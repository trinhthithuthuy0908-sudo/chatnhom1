/** /api/auth/* – A1 đăng ký, A2 đăng nhập, A3 đăng xuất (LLD 3.4.2). */
import { Router } from 'express';
import type { MeResponse, RegisterResponse } from '@chat/shared';
import type { AppContext } from '../../context';
import type { AuthService } from '../../modules/auth/auth.service';
import { AppError } from '../errors';
import { readSessionToken, SESSION_COOKIE, sessionCookieOptions } from '../requireSession';

export function authRoutes(ctx: AppContext, auth: AuthService): Router {
  const r = Router();

  // A1 – TK-01, TK-02. Không đặt cookie phiên: người dùng tự đăng nhập (SRS OQ-16)
  r.post('/register', async (req, res) => {
    const user = await auth.register(req.body);
    res.status(201).json({ user } satisfies RegisterResponse);
  });

  // A2 – TK-03
  r.post('/login', async (req, res) => {
    const { user, token, session } = await auth.login(req.body);
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions(ctx, ctx.config.sessionTtlMs));
    res.status(200).json({ user, session: { expiresAt: session.expiresAt } } satisfies MeResponse);
  });

  // A3 – TK-03: hủy phiên ở máy chủ, ngắt realtime, xóa cookie
  r.post('/logout', async (req, res) => {
    const session = await auth.validateSession(readSessionToken(req.headers.cookie));
    res.cookie(SESSION_COOKIE, '', sessionCookieOptions(ctx, 0));
    if (!session) throw new AppError('SESSION_INVALID');
    await auth.logout(session);
    res.status(204).end();
  });

  return r;
}
