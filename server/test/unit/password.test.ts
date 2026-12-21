/** Băm mật khẩu argon2id và chuỗi phiên (TK-02, TK-03). */
import { describe, expect, it } from 'vitest';
import { getDummyHash, hashPassword, verifyPassword } from '../../src/modules/auth/password';
import { hashToken, newToken } from '../../src/modules/auth/sessionToken';

describe('password (argon2id)', () => {
  it('băm ra định dạng $argon2id$, không chứa mật khẩu gốc; mỗi lần băm khác nhau (có salt)', async () => {
    const h1 = await hashPassword('abc12345');
    const h2 = await hashPassword('abc12345');
    expect(h1.startsWith('$argon2id$')).toBe(true);
    expect(h1).not.toContain('abc12345');
    expect(h1).not.toBe(h2);
  });

  it('so khớp đúng/sai; giá trị băm hỏng thì trả false thay vì ném lỗi', async () => {
    const h = await hashPassword('abc12345');
    expect(await verifyPassword(h, 'abc12345')).toBe(true);
    expect(await verifyPassword(h, 'abc12346')).toBe(false);
    expect(await verifyPassword('khong-phai-bam', 'abc12345')).toBe(false);
  });

  it('băm giả dùng chung, không khớp mật khẩu thông thường', async () => {
    expect(await getDummyHash()).toBe(await getDummyHash());
    expect(await verifyPassword(await getDummyHash(), 'abc12345')).toBe(false);
  });
});

describe('sessionToken', () => {
  it('chuỗi phiên 32 byte base64url (43 ký tự); băm SHA-256 hex 64 ký tự', () => {
    const t = newToken();
    expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newToken()).not.toBe(t);
    expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t)).toBe(hashToken(t));
  });
});
