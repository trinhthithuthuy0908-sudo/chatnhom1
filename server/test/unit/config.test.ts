/** Cấu hình – T-DB-01 (LLD 3.12) và các quy tắc của LLD 3.11. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { describeDatabase, loadDotEnv, parseConfig, ROOT_DIR } from '../../src/config';

const base = {
  NODE_ENV: 'development',
  PORT: '3000',
  DATABASE_URL: 'file:./data/chat.db',
  SESSION_TTL_HOURS: '8',
  COOKIE_SECURE: 'false',
  ALLOWED_ORIGIN: 'http://localhost:3000',
};

describe('parseConfig', () => {
  it('đọc đúng các giá trị mẫu của .env.example', () => {
    const c = parseConfig(base);
    expect(c).toMatchObject({
      nodeEnv: 'development',
      port: 3000,
      database: { kind: 'sqlite', path: join(ROOT_DIR, 'data', 'chat.db') },
      redisUrl: null,
      sessionTtlMs: 8 * 3600 * 1000,
      cookieSecure: false,
      allowedOrigin: 'http://localhost:3000',
      logLevel: 'info',
    });
  });

  it('T-DB-01: DATABASE_URL=:memory: khi NODE_ENV=production → báo lỗi (NFR-07)', () => {
    expect(() => parseConfig({ ...base, NODE_ENV: 'production', DATABASE_URL: ':memory:' })).toThrow(/:memory:/);
    expect(() => parseConfig({ ...base, DATABASE_URL: ':memory:' })).toThrow(/:memory:/);
    expect(parseConfig({ ...base, NODE_ENV: 'test', DATABASE_URL: ':memory:' }).database).toEqual({ kind: 'sqlite', path: ':memory:' });
  });

  it('thiếu biến bắt buộc → báo tên biến, không in giá trị', () => {
    const { PORT: _p, ...missing } = base;
    expect(() => parseConfig(missing)).toThrow(/PORT/);
  });

  it('PostgreSQL (Vercel – HLD ADR-01 bản 0.3): nhận postgres:// và postgresql://; dạng khác báo rõ', () => {
    expect(parseConfig({ ...base, DATABASE_URL: 'postgres://u:p@h:5432/db' }).database).toEqual({
      kind: 'postgres',
      url: 'postgres://u:p@h:5432/db',
    });
    expect(parseConfig({ ...base, DATABASE_URL: 'postgresql://u@h/db?sslmode=require' }).database.kind).toBe('postgres');
    expect(() => parseConfig({ ...base, DATABASE_URL: 'mysql://u@h/db' })).toThrow(/PostgreSQL/);
  });

  it('describeDatabase không để lộ mật khẩu trong chuỗi kết nối (HLD G-06)', () => {
    const d = parseConfig({ ...base, DATABASE_URL: 'postgres://user:bi-mat-123@db.example:5432/chat' }).database;
    expect(describeDatabase(d)).toBe('postgres://db.example:5432/chat');
    expect(describeDatabase(d)).not.toContain('bi-mat-123');
  });

  it('REDIS_URL (LLD 3.11): để trống → null; rediss:// → nhận; dạng khác → báo lỗi', () => {
    expect(parseConfig({ ...base, REDIS_URL: '' }).redisUrl).toBeNull();
    expect(parseConfig({ ...base, REDIS_URL: 'rediss://default:x@r.example:6379' }).redisUrl).toBe('rediss://default:x@r.example:6379');
    expect(() => parseConfig({ ...base, REDIS_URL: 'https://r.example' })).toThrow(/REDIS_URL/);
  });

  it('PORT không bắt buộc khi chạy trong Vercel Function (biến VERCEL) – LLD 3.11.1', () => {
    const { PORT: _p, ...noPort } = base;
    expect(parseConfig({ ...noPort, VERCEL: '1' }).port).toBe(3000);
    expect(() => parseConfig(noPort)).toThrow(/PORT/);
  });

  it('T-AD-28: ANON_MESSAGE_TTL_SECONDS – mặc định 900; development đổi được (60); production bỏ qua và báo cờ để ghi nhật ký; ngoài 10–86400 → lỗi', () => {
    expect(parseConfig(base)).toMatchObject({ anonMessageTtlSeconds: 900, anonTtlOverrideIgnored: false });
    expect(parseConfig({ ...base, ANON_MESSAGE_TTL_SECONDS: '' }).anonMessageTtlSeconds).toBe(900);
    expect(parseConfig({ ...base, ANON_MESSAGE_TTL_SECONDS: '60' })).toMatchObject({
      anonMessageTtlSeconds: 60,
      anonTtlOverrideIgnored: false,
    });
    expect(parseConfig({ ...base, NODE_ENV: 'production', ANON_MESSAGE_TTL_SECONDS: '60' })).toMatchObject({
      anonMessageTtlSeconds: 900,
      anonTtlOverrideIgnored: true,
    });
    for (const v of ['5', '86401', 'abc', '1.5']) {
      expect(() => parseConfig({ ...base, ANON_MESSAGE_TTL_SECONDS: v }), v).toThrow(/ANON_MESSAGE_TTL_SECONDS/);
    }
  });

  it('COOKIE_SECURE=true bật cờ Secure', () => {
    expect(parseConfig({ ...base, COOKIE_SECURE: 'true' }).cookieSecure).toBe(true);
  });
});

describe('loadDotEnv', () => {
  it('nạp tệp .env nhưng không ghi đè biến đã có trong môi trường', () => {
    const dir = mkdtempSync(join(tmpdir(), 'chat-env-'));
    const file = join(dir, '.env');
    writeFileSync(file, '# chú thích\nPORT=4000\nALLOWED_ORIGIN="http://a.example"\n');
    const env: Record<string, string | undefined> = { ALLOWED_ORIGIN: 'http://localhost:5173' };
    loadDotEnv(file, env);
    expect(env).toEqual({ PORT: '4000', ALLOWED_ORIGIN: 'http://localhost:5173' });
  });
});
