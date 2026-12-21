/**
 * Dựng máy chủ thật (Express + Socket.IO) trên cổng ngẫu nhiên (LLD 3.2 testDb; 3.12.1).
 * - Mặc định: SQLite ":memory:", không Redis – ai cũng chạy được bằng `npm test`.
 * - Có TEST_DATABASE_URL (PostgreSQL): mỗi máy chủ test dùng một schema riêng, chạy migration PostgreSQL,
 *   xóa schema khi đóng. KHÔNG trỏ biến này vào CSDL demo.
 * - Có TEST_REDIS_URL: test realtime/multi-instance dựng nhiều máy chủ dùng chung Redis adapter.
 * Nhật ký được giữ trong mảng `logs` để kiểm tra không lộ mật khẩu/chuỗi phiên.
 */
import type { Server } from 'node:http';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import pg from 'pg';
import type { Server as IoServer } from 'socket.io';
import supertest from 'supertest';
import { parseConfig } from '../../src/config';
import type { AppContext } from '../../src/context';
import { createLogger } from '../../src/logging';
import { createChatServer } from '../../src/server';
import { openPostgres, openSqlite, type OpenedDb } from '../../src/storage/db';
import { runMigrations } from '../../src/storage/migrate';

export const TEST_ORIGIN = 'http://localhost:3000';
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || undefined;
export const TEST_REDIS_URL = process.env.TEST_REDIS_URL || undefined;
/** CSDL mà bộ test đang chạy trên đó */
export const TEST_DB_KIND: 'sqlite' | 'postgres' = TEST_DATABASE_URL ? 'postgres' : 'sqlite';

export type TestServer = {
  url: string;
  server: Server;
  ctx: AppContext;
  logs: string[];
  /** Socket.IO server thật – để test kiểm tra kênh truyền và phòng của từng kết nối phía máy chủ */
  io: IoServer;
  /** Truy vấn trực tiếp CSDL để kiểm tra dữ liệu đã lưu. Tham số viết `?` cho cả hai CSDL. */
  query: <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;
  api: () => supertest.Agent;
  /** Đổi đồng hồ của máy chủ (giả lập thời gian trôi) */
  setNow: (fn: () => Date) => void;
  close: () => Promise<void>;
};

/** Chỗ lưu dữ liệu dùng lại giữa hai lần khởi động (test lưu bền): tệp SQLite hoặc schema PostgreSQL */
export type TestStore = { kind: 'sqlite'; file: string } | { kind: 'postgres'; schema: string };

let admin: pg.Pool | undefined;
function adminPool(): pg.Pool {
  admin ??= new pg.Pool({ connectionString: TEST_DATABASE_URL, max: 2 });
  return admin;
}

export function newTestStore(dir: string): TestStore {
  return TEST_DB_KIND === 'postgres'
    ? { kind: 'postgres', schema: `persist_${randomBytes(4).toString('hex')}` }
    : { kind: 'sqlite', file: `${dir}/chat.db` };
}

async function openTestDb(store?: TestStore): Promise<{ opened: OpenedDb; drop: () => Promise<void> }> {
  if (TEST_DB_KIND === 'sqlite') {
    const path = store?.kind === 'sqlite' ? store.file : ':memory:';
    return { opened: openSqlite(path), drop: async () => {} };
  }
  const schema = store?.kind === 'postgres' ? store.schema : `t_${randomBytes(6).toString('hex')}`;
  await adminPool().query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
  const opened = openPostgres(TEST_DATABASE_URL!, { searchPath: schema });
  return { opened, drop: async () => void (await adminPool().query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`)) };
}

export async function startTestServer(
  opts: { ttlHours?: number; store?: TestStore; keepStore?: boolean; redisUrl?: string } = {},
): Promise<TestServer> {
  const config = parseConfig({
    NODE_ENV: 'test',
    PORT: '3000',
    DATABASE_URL: TEST_DATABASE_URL ?? ':memory:',
    SESSION_TTL_HOURS: String(opts.ttlHours ?? 8),
    COOKIE_SECURE: 'false',
    ALLOWED_ORIGIN: TEST_ORIGIN,
    LOG_LEVEL: 'debug',
    REDIS_URL: opts.redisUrl ?? '',
  });
  const logs: string[] = [];
  const log = createLogger('debug', (line) => logs.push(line));
  const { opened, drop } = await openTestDb(opts.store);
  await runMigrations(opened);

  let now: () => Date = () => new Date();
  const s = await createChatServer(config, { log, clock: () => now(), opened });
  await new Promise<void>((resolve) => s.httpServer.listen(0, '127.0.0.1', resolve));
  const { port } = s.httpServer.address() as AddressInfo;

  const query = async <T,>(text: string, params: unknown[] = []): Promise<T[]> => {
    if (opened.kind === 'sqlite') {
      const stmt = opened.sqlite.prepare(text);
      if (stmt.reader) return stmt.all(...params) as T[];
      stmt.run(...params);
      return [];
    }
    let i = 0;
    const pgText = text.replace(/\?/g, () => `$${++i}`);
    return (await opened.pool.query(pgText, params)).rows as T[];
  };

  return {
    url: `http://127.0.0.1:${port}`,
    server: s.httpServer,
    ctx: s.ctx,
    logs,
    io: s.io,
    query,
    api: () => supertest.agent(s.httpServer),
    setNow: (fn) => {
      now = fn;
    },
    close: async () => {
      await s.close();
      if (!opts.keepStore) await drop();
    },
  };
}

/** Xóa chỗ lưu dùng chung sau test (schema PostgreSQL); tệp SQLite thì test tự xóa thư mục tạm */
export async function dropTestStore(store: TestStore): Promise<void> {
  if (store.kind === 'postgres') await adminPool().query(`DROP SCHEMA IF EXISTS ${store.schema} CASCADE`);
}

/** Mở một kết nối CSDL riêng tới schema mới (test migration) */
export async function openFreshTestDb(): Promise<{ opened: OpenedDb; drop: () => Promise<void> }> {
  return openTestDb();
}
