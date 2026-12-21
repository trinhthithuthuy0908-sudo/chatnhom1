/**
 * Đọc và kiểm tra biến môi trường (LLD mục 3.11). Sai thì dừng máy chủ với thông báo rõ ràng.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { ANON_MESSAGE_TTL_SECONDS_DEFAULT } from '@chat/shared';

/** Thư mục gốc của repo (chứa .env, data/, client/). */
export const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** CSDL chọn theo DATABASE_URL (HLD ADR-01 bản 0.3): SQLite cho local/test, PostgreSQL cho Vercel. */
export type DatabaseConfig =
  /** `path`: đường dẫn tuyệt đối tới tệp SQLite, hoặc ":memory:" (chỉ khi test) */
  | { kind: 'sqlite'; path: string }
  | { kind: 'postgres'; url: string };

export type Config = {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  database: DatabaseConfig;
  /** Chuỗi kết nối Redis cho Socket.IO adapter (chỉ Vercel – LLD 3.5.1); null = không bật adapter */
  redisUrl: string | null;
  sessionTtlMs: number;
  cookieSecure: boolean;
  allowedOrigin: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  /** Thời hạn tin nhóm ẩn danh, giây (R-AD-17; LLD 3.14.2). Luôn 900 khi NODE_ENV=production. */
  anonMessageTtlSeconds: number;
  /** true khi ANON_MESSAGE_TTL_SECONDS bị bỏ qua vì đang ở production – server.ts ghi nhật ký anon_ttl_override_ignored */
  anonTtlOverrideIgnored: boolean;
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  // Không bắt buộc khi chạy trong Vercel Function (biến hệ thống VERCEL có giá trị) – LLD 3.11.1
  PORT: z.coerce.number().int().min(1).max(65535).optional(),
  VERCEL: z.string().optional(),
  DATABASE_URL: z.string().min(1),
  // Số dương, tính bằng giờ; cho phép số thập phân để chạy thử hết hạn (FRS AC-FRS03-4)
  SESSION_TTL_HOURS: z.coerce.number().positive(),
  COOKIE_SECURE: z.enum(['true', 'false']),
  ALLOWED_ORIGIN: z.string().url(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  // Biến để trống được coi như không khai báo
  REDIS_URL: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^rediss?:\/\//).optional()),
  // R-AD-17: số nguyên 10–86400; để trống = mặc định 900 (LLD 3.14.2)
  ANON_MESSAGE_TTL_SECONDS: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().int().min(10).max(86400).optional(),
  ),
});

/**
 * Nạp tệp .env ở thư mục gốc nếu có. Biến đã có sẵn trong môi trường được ưu tiên
 * (để script `npm run dev` ghi đè được ALLOWED_ORIGIN).
 */
export function loadDotEnv(file = resolve(ROOT_DIR, '.env'), env = process.env): void {
  if (!existsSync(file)) return;
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    if (env[key] === undefined) env[key] = value;
  }
}

export function parseConfig(env: Record<string, string | undefined>): Config {
  const r = envSchema.safeParse(env);
  if (!r.success) {
    const names = [...new Set(r.error.issues.map((i) => i.path.join('.')))].join(', ');
    throw new Error(
      `Cấu hình không hợp lệ hoặc còn thiếu: ${names}. Hãy tạo tệp .env từ .env.example (xem README).`,
    );
  }
  const e = r.data;
  if (e.PORT === undefined && !e.VERCEL) {
    throw new Error('Cấu hình không hợp lệ hoặc còn thiếu: PORT. Hãy tạo tệp .env từ .env.example (xem README).');
  }
  return {
    nodeEnv: e.NODE_ENV,
    port: e.PORT ?? 3000,
    database: resolveDatabase(e.DATABASE_URL, e.NODE_ENV),
    redisUrl: e.REDIS_URL ?? null,
    sessionTtlMs: Math.round(e.SESSION_TTL_HOURS * 3600 * 1000),
    cookieSecure: e.COOKIE_SECURE === 'true',
    allowedOrigin: e.ALLOWED_ORIGIN.replace(/\/$/, ''),
    logLevel: e.LOG_LEVEL,
    // R-AD-17: chỉ đổi được thời hạn khi KHÔNG chạy production
    anonMessageTtlSeconds:
      e.NODE_ENV !== 'production' && e.ANON_MESSAGE_TTL_SECONDS !== undefined
        ? e.ANON_MESSAGE_TTL_SECONDS
        : ANON_MESSAGE_TTL_SECONDS_DEFAULT,
    anonTtlOverrideIgnored: e.NODE_ENV === 'production' && e.ANON_MESSAGE_TTL_SECONDS !== undefined,
  };
}

function resolveDatabase(url: string, nodeEnv: Config['nodeEnv']): DatabaseConfig {
  if (url === ':memory:') {
    // NFR-07: dữ liệu chỉ trong bộ nhớ sẽ mất khi khởi động lại (LLD 3.11, T-DB-01)
    if (nodeEnv !== 'test') {
      throw new Error('DATABASE_URL=:memory: chỉ được dùng khi NODE_ENV=test (NFR-07).');
    }
    return { kind: 'sqlite', path: ':memory:' };
  }
  if (url.startsWith('file:')) {
    const p = url.slice('file:'.length);
    if (!p) throw new Error('DATABASE_URL dạng file: phải có đường dẫn tệp.');
    return { kind: 'sqlite', path: isAbsolute(p) ? p : resolve(ROOT_DIR, p) };
  }
  // PostgreSQL cho môi trường Vercel (HLD ADR-01 bản 0.3; LLD 3.10.2 D-01)
  if (/^postgres(ql)?:\/\//.test(url)) return { kind: 'postgres', url };
  throw new Error('DATABASE_URL phải có dạng file:<đường dẫn> (SQLite) hoặc postgres://… (PostgreSQL).');
}

/** Mô tả CSDL để ghi nhật ký – KHÔNG kèm mật khẩu trong chuỗi kết nối (HLD G-06). */
export function describeDatabase(d: DatabaseConfig): string {
  if (d.kind === 'sqlite') return d.path;
  try {
    const u = new URL(d.url);
    return `postgres://${u.host}${u.pathname}`;
  } catch {
    return 'postgres://(không đọc được)';
  }
}

export function loadConfig(): Config {
  loadDotEnv();
  return parseConfig(process.env);
}
