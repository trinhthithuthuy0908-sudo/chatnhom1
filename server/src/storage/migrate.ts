/**
 * Chạy migration theo thứ tự tên tệp; mỗi tệp chạy đúng một lần trong một giao dịch (bảng schema_migrations).
 * Thư mục: migrations/sqlite/ hoặc migrations/postgres/ theo CSDL đang dùng (LLD 3.10.3).
 * Dùng trực tiếp: `npm run db:migrate` (đọc DATABASE_URL từ .env hoặc biến môi trường).
 * Trên Vercel: chỉ chạy ở bước build của bản production (`npm run vercel:migrate`), không chạy khi function khởi động.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sql } from 'kysely';
import type { OpenedDb } from './db';

export const MIGRATIONS_ROOT = join(dirname(fileURLToPath(import.meta.url)), 'migrations');

function pending(dir: string, done: Set<string>): string[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql') && !done.has(f))
    .sort();
}

export async function runMigrations(opened: OpenedDb, root = MIGRATIONS_ROOT): Promise<string[]> {
  const applied: string[] = [];
  if (opened.kind === 'sqlite') {
    const { sqlite } = opened;
    sqlite.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )`);
    const done = new Set(
      (sqlite.prepare('SELECT name FROM schema_migrations').all() as { name: string }[]).map((r) => r.name),
    );
    const dir = join(root, 'sqlite');
    for (const file of pending(dir, done)) {
      const text = readFileSync(join(dir, file), 'utf8');
      sqlite.transaction(() => {
        sqlite.exec(text);
        sqlite.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(file);
      })();
      applied.push(file);
    }
    return applied;
  }

  const { db } = opened;
  await sql`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`.execute(db);
  const rows = await sql<{ name: string }>`SELECT name FROM schema_migrations`.execute(db);
  const done = new Set(rows.rows.map((r) => r.name));
  const dir = join(root, 'postgres');
  for (const file of pending(dir, done)) {
    const text = readFileSync(join(dir, file), 'utf8');
    await db.transaction().execute(async (trx) => {
      // Không có tham số → giao thức "simple query" của pg, chạy được nhiều câu lệnh trong một tệp
      await sql.raw(text).execute(trx);
      await sql`INSERT INTO schema_migrations (name) VALUES (${file})`.execute(trx);
    });
    applied.push(file);
  }
  return applied;
}

// Chạy như một lệnh độc lập
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { describeDatabase, loadConfig } = await import('../config');
  const { openDatabase } = await import('./db');
  // Bước build trên Vercel: chỉ bản production mới có CSDL (HLD ADR-05, LLD 3.10.3)
  if (process.argv.includes('--vercel') && process.env.VERCEL_ENV !== 'production') {
    console.log(`Bỏ qua migration: VERCEL_ENV=${process.env.VERCEL_ENV ?? '(trống)'} không phải production.`);
    process.exit(0);
  }
  const config = loadConfig();
  const opened = openDatabase(config.database);
  try {
    const applied = await runMigrations(opened);
    const where = describeDatabase(config.database);
    console.log(applied.length ? `Đã chạy migration: ${applied.join(', ')} → ${where}` : `CSDL đã ở phiên bản mới nhất: ${where}`);
  } finally {
    await opened.close();
  }
}
