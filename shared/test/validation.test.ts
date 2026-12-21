import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  checkPassword,
  cpLength,
  escapeLike,
  fieldErrors,
  loginSchema,
  messageText,
  normalizeSearchQuery,
  registerSchema,
  toSearchKey,
  updateProfileSchema,
} from '../src/index';

describe('TK-02 – quy tắc mật khẩu (AC-TK02-1, AC-FRS02-1)', () => {
  it('chấp nhận "abc12345"', () => {
    expect(checkPassword('abc12345')).toBeNull();
  });
  it.each(['abcdefgh', '12345678', 'abc1234'])('từ chối "%s" với E-TK02-01', (pw) => {
    expect(checkPassword(pw)).toBe('E-TK02-01');
  });
  it('chữ cái có dấu tiếng Việt được tính là chữ', () => {
    expect(checkPassword('mậtkhẩu1')).toBeNull();
    expect(checkPassword('đđđđđđđ1')).toBeNull();
  });
  it('giới hạn trên 128 ký tự (đếm code point)', () => {
    expect(checkPassword('a1' + 'x'.repeat(126))).toBeNull();
    expect(checkPassword('a1' + 'x'.repeat(127))).toBe('E-TK02-01');
  });
  it('rỗng → E-GEN-02', () => {
    expect(checkPassword('')).toBe('E-GEN-02');
  });
});

describe('TK-01 – lược đồ đăng ký', () => {
  it('hợp lệ: chuyển tên đăng nhập thành chữ thường, NFC tên hiển thị, bỏ trường lạ', () => {
    const r = registerSchema.safeParse({
      username: 'AN.Nguyen',
      password: 'matkhau123',
      displayName: '  An Nguyễn  ', // "Nguyễn" gõ bằng dấu tổ hợp
      userId: 99,
    });
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data).toEqual({ username: 'an.nguyen', password: 'matkhau123', displayName: 'An Nguyễn' });
  });

  it.each([
    ['an nguyen', 'E-TK01-02'],
    ['ab', 'E-TK01-02'],
    ['a'.repeat(31), 'E-TK01-02'],
    ['an-nguyen', 'E-TK01-02'],
    ['nguyễn', 'E-TK01-02'],
    ['', 'E-GEN-02'],
  ])('tên đăng nhập "%s" → %s', (username, key) => {
    const r = registerSchema.safeParse({ username, password: 'abc12345', displayName: 'A' });
    expect(r.success).toBe(false);
    if (r.success) return;
    expect(fieldErrors(r.error).username).toBe(key);
  });

  it('thiếu cả ba trường → mỗi trường có đúng mã lỗi (AC-01.4)', () => {
    const r = registerSchema.safeParse({});
    expect(r.success).toBe(false);
    if (r.success) return;
    expect(fieldErrors(r.error)).toEqual({
      username: 'E-GEN-02',
      password: 'E-GEN-02',
      displayName: 'E-TK01-03',
    });
  });

  it('tên hiển thị: chỉ khoảng trắng hoặc 51 ký tự → E-TK01-03; đúng 50 ký tự có dấu → hợp lệ', () => {
    const bad1 = updateProfileSchema.safeParse({ displayName: '   ' });
    const bad2 = updateProfileSchema.safeParse({ displayName: 'ữ'.repeat(51) });
    const ok = updateProfileSchema.safeParse({ displayName: 'ữ'.repeat(50) });
    expect(bad1.success || bad2.success).toBe(false);
    expect(ok.success).toBe(true);
  });
});

describe('TK-03/TK-04 – lược đồ đăng nhập và đổi mật khẩu', () => {
  it('đăng nhập thiếu ô → E-TK03-03', () => {
    const r = loginSchema.safeParse({ username: 'an.nguyen', password: '' });
    expect(r.success).toBe(false);
    if (r.success) return;
    expect(Object.values(fieldErrors(r.error))).toContain('E-TK03-03');
  });
  it('đổi mật khẩu: mật khẩu cũ rỗng → E-GEN-02; mật khẩu mới yếu → E-TK02-01', () => {
    const r = changePasswordSchema.safeParse({ oldPassword: '', newPassword: 'abcdefgh' });
    expect(r.success).toBe(false);
    if (r.success) return;
    expect(fieldErrors(r.error)).toEqual({ oldPassword: 'E-GEN-02', newPassword: 'E-TK02-01' });
  });
});

describe('Unicode, tìm kiếm (NFR-08, NFR-09)', () => {
  it('đếm theo code point: emoji tính là 1', () => {
    expect(cpLength('😀')).toBe(1);
    expect('😀'.length).toBe(2);
  });
  it('NFC trước khi đếm: "Tiếng Việt" gõ dấu tổ hợp vẫn là 10 ký tự', () => {
    const decomposed = 'Tiếng Việt';
    expect(cpLength(decomposed)).toBe(14);
    expect(cpLength(decomposed.normalize('NFC'))).toBe(10);
  });
  it('chữ thường tiếng Việt có dấu đúng (không như lower() của SQLite)', () => {
    expect(toSearchKey('ĐÂY NGUYỄN')).toBe('đây nguyễn');
    expect(normalizeSearchQuery('  NGUYỄN ')).toBe('nguyễn');
  });
  it('thoát ký tự LIKE', () => {
    expect(escapeLike('50%_a\\b')).toBe('50\\%\\_a\\\\b');
  });
});

describe('Danh mục thông báo', () => {
  it('E-GEN-02 điền tên ô', () => {
    expect(messageText('E-GEN-02', 'oldPassword')).toBe('Vui lòng nhập mật khẩu cũ.');
    expect(messageText('E-TK03-01')).toBe('Tên đăng nhập hoặc mật khẩu không đúng.');
  });
});
