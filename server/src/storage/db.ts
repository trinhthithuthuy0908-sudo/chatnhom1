/**
 * Mở CSDL theo cấu hình (HLD 3.7.1, ADR-01 bản 0.3; LLD 3.10.2 D-01):
 * - SQLite (local, test): bật khóa ngoại, WAL, thời gian chờ khi CSDL bận.
 * - PostgreSQL (Vercel): pool `pg`; đổi kiểu BIGINT → number, TIMESTAMPTZ → chuỗi ISO (D-09, D-10).
 * Module storage là nơi DUY NHẤT có câu lệnh SQL (HLD G-01).
 */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import BetterSqlite3 from 'better-sqlite3';
import { Kysely, PostgresDialect, SqliteDialect } from 'kysely';
import pg from 'pg';
import type { DatabaseConfig } from '../config';
import type { Database } from './schema';

export { isUniqueViolation } from './dialect';

export type Db = Kysely<Database>;
export type OpenedDb =
  | { kind: 'sqlite'; db: Db; sqlite: BetterSqlite3.Database; close: () => Promise<void> }
  | { kind: 'postgres'; db: Db; pool: pg.Pool; close: () => Promise<void> };

const PG_INT8 = 20;
const PG_TIMESTAMPTZ = 1184;
const PG_TIMESTAMP = 1114;
let pgTypesSet = false;

/** D-09, D-10: giữ đúng quy ước API (C-03) – id là số, thời gian là chuỗi ISO-8601 UTC có mili giây */
function setPgTypeParsers(): void {
  if (pgTypesSet) return;
  pg.types.setTypeParser(PG_INT8, (v) => Number(v));
  pg.types.setTypeParser(PG_TIMESTAMPTZ, (v) => new Date(v).toISOString());
  pg.types.setTypeParser(PG_TIMESTAMP, (v) => new Date(`${v}Z`).toISOString());
  pgTypesSet = true;
}

export function openSqlite(path: string): OpenedDb {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const sqlite = new BetterSqlite3(path);
  sqlite.pragma('foreign_keys = ON');
  if (path !== ':memory:') sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('busy_timeout = 5000');
  const db = new Kysely<Database>({ dialect: new SqliteDialect({ database: sqlite }) });
  return { kind: 'sqlite', db, sqlite, close: () => db.destroy() };
}

export function openPostgres(url: string, opts: { max?: number; searchPath?: string } = {}): OpenedDb {
  setPgTypeParsers();
  const pool = new pg.Pool({
    connectionString: url,
    // Mỗi instance của Vercel Function có pool riêng; giữ nhỏ (LLD 3.11.1 – dùng chuỗi kết nối pooled)
    max: opts.max ?? 5,
    ...(opts.searchPath ? { options: `-c search_path=${opts.searchPath}` } : {}),
  });
  const db = new Kysely<Database>({ dialect: new PostgresDialect({ pool }) });
  return { kind: 'postgres', db, pool, close: () => db.destroy() };
}

export function openDatabase(cfg: DatabaseConfig): OpenedDb {
  return cfg.kind === 'sqlite' ? openSqlite(cfg.path) : openPostgres(cfg.url);
}
