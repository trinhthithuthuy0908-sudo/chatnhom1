/**
 * Module auth (HLD 3.6.1): đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, kiểm tra phiên.
 * Mã yêu cầu: TK-01, TK-02, TK-03, TK-04.
 */
import { randomUUID } from 'node:crypto';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  toSearchKey,
  type UserPublic,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { isUniqueViolation } from '../../storage/db';
import type { SessionRecord } from '../../storage/repositories/sessions.repo';
import { getDummyHash, hashPassword, verifyPassword } from './password';
import { hashToken, newToken } from './sessionToken';

export function createAuthService(ctx: AppContext) {
  const { users, sessions } = ctx.repos;
  const nowIso = () => ctx.clock().toISOString();

  return {
    /** A1 – TK-01, TK-02. Không tạo phiên (SRS OQ-16). */
    async register(input: unknown): Promise<UserPublic> {
      const parsed = registerSchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const { username, password, displayName } = parsed.data;
      const passwordHash = await hashPassword(password);
      try {
        // Không kiểm tra trước rồi mới ghi: dựa vào UNIQUE của CSDL để chống đăng ký trùng cùng lúc (LLD 3.3)
        const user = await users.insert({
          username,
          passwordHash,
          displayName,
          displayNameSearch: toSearchKey(displayName),
          now: nowIso(),
        });
        ctx.log.info('user_registered', { userId: user.id });
        return user;
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new AppError('USERNAME_TAKEN', { fields: { username: 'E-TK01-01' } });
        }
        throw err;
      }
    },

    /** A2 – TK-03. Trả chuỗi phiên gốc để đặt vào cookie; CSDL chỉ lưu giá trị băm. */
    async login(input: unknown): Promise<{ user: UserPublic; token: string; session: SessionRecord }> {
      const parsed = loginSchema.safeParse(input);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR', { messageKey: 'E-TK03-03' });
      const { username, password } = parsed.data;

      const found = await users.findCredentials(username);
      // Tài khoản không tồn tại vẫn so khớp với băm giả để thời gian phản hồi như nhau (LLD L-05)
      const ok = await verifyPassword(found?.passwordHash ?? (await getDummyHash()), password);
      if (!found || !ok) {
        ctx.log.warn('login_failed', {});
        throw new AppError('INVALID_CREDENTIALS');
      }

      const token = newToken();
      const now = ctx.clock();
      const session: SessionRecord = {
        id: randomUUID(),
        userId: found.user.id,
        expiresAt: new Date(now.getTime() + ctx.config.sessionTtlMs).toISOString(),
      };
      await sessions.insert({ ...session, tokenHash: hashToken(token), createdAt: now.toISOString() });
      ctx.log.info('login_succeeded', { userId: found.user.id });
      return { user: found.user, token, session };
    },

    /** Kiểm tra phiên cho REST và cho bắt tay Socket.IO (HLD 3.5 bước 2, 3). */
    async validateSession(token: string | undefined): Promise<SessionRecord | undefined> {
      if (!token) return undefined;
      return sessions.findValid(hashToken(token), nowIso());
    },

    /** A3 – hủy phiên ở máy chủ và ngắt ngay kết nối realtime của phiên (SRS TK-03 R2). */
    async logout(session: SessionRecord): Promise<void> {
      await sessions.revoke(session.id, nowIso());
      ctx.realtime.endSession(session.id, 'logout');
      ctx.log.info('logout', { userId: session.userId });
    },

    /** A6 – TK-04. Người dùng lấy từ phiên (LLD C-08). Phiên hiện tại giữ nguyên (SRS TK-04 R4). */
    async changePassword(userId: number, input: unknown): Promise<void> {
      const parsed = changePasswordSchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const { oldPassword, newPassword } = parsed.data;
      const currentHash = await users.findPasswordHashById(userId);
      if (!currentHash || !(await verifyPassword(currentHash, oldPassword))) {
        // 400, không phải 401, để giao diện không đăng xuất nhầm (LLD C-07)
        throw new AppError('WRONG_OLD_PASSWORD', { fields: { oldPassword: 'E-TK04-01' } });
      }
      await users.updatePasswordHash(userId, await hashPassword(newPassword), nowIso());
      ctx.log.info('password_changed', { userId });
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
