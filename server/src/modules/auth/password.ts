/**
 * Băm và so khớp mật khẩu bằng argon2id (HLD 3.3; SRS TK-02 R2).
 * Đầu vào phải là chuỗi đã chuẩn hóa NFC (LLD 3.3).
 */
import argon2 from 'argon2';

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

let dummyHash: Promise<string> | undefined;

/**
 * Giá trị băm giả để so khớp khi tài khoản không tồn tại, cho thời gian phản hồi
 * của "sai tên" và "sai mật khẩu" không khác nhau (LLD A2, L-05).
 */
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword('khong-phai-mat-khau-that-0');
  return dummyHash;
}
