/**
 * Gộp máy chủ thành MỘT tệp ESM cho Vercel Function (LLD 3.11.2, cách 2 – HLD OQ-76):
 *   server/src/vercel.ts → server/dist/vercel.mjs
 * Lý do: khi để Vercel tự dịch, các lệnh import không đuôi (`./app`) và gói `@chat/shared` (TypeScript)
 * không chạy được trên Node ESM (đã thử bằng `vercel build` ngày 14/11/2026: ERR_MODULE_NOT_FOUND).
 * Thư viện native (argon2, better-sqlite3) và gói tùy chọn để ngoài; Vercel tự kèm chúng theo api/index.js.
 * Chạy thử trên máy: node scripts/build-vercel-function.mjs
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: [join(ROOT, 'server', 'src', 'vercel.ts')],
  outfile: join(ROOT, 'server', 'dist', 'vercel.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: false,
  external: ['argon2', 'better-sqlite3', 'pg-native', 'bufferutil', 'utf-8-validate'],
  // Thư viện CommonJS trong gói ESM vẫn gọi được require()
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  logLevel: 'info',
});
