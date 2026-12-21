/** Chuỗi phiên ngẫu nhiên 32 byte (base64url) và giá trị băm SHA-256 hex 64 ký tự (LLD 3.7.6). */
import { createHash, randomBytes } from 'node:crypto';

export const newToken = (): string => randomBytes(32).toString('base64url');

export const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');
