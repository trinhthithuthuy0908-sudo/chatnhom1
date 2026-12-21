/**
 * T-AD-31 (bước 2) – R-AD-19b, HLD ADR-06, FRS RR-AD-06: bộ hẹn giờ dọn tin chỉ chạy ở tiến trình thường
 * (server/src/index.ts – npm start / npm run dev). Điểm vào Vercel (vercel.ts) và phần dựng máy chủ dùng chung
 * (server.ts, cũng là phần test dùng) KHÔNG được bật bộ hẹn giờ. Kiểm tra tĩnh trên mã nguồn để tránh hồi quy.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const src = (f: string) => readFileSync(fileURLToPath(new URL(`../../src/${f}`, import.meta.url)), 'utf8');

describe('T-AD-31 / R-AD-19b: nơi bật bộ hẹn giờ dọn tin ẩn danh', () => {
  it('chỉ index.ts gọi startAnonPurgeTimer; vercel.ts và server.ts không gọi', () => {
    expect(src('index.ts')).toMatch(/startAnonPurgeTimer\(/);
    for (const f of ['vercel.ts', 'server.ts', 'app.ts']) {
      expect(src(f), f).not.toMatch(/startAnonPurgeTimer|purgeExpired/);
    }
  });
});
