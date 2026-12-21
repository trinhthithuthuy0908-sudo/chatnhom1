/**
 * Middleware: cookie sid → băm → tra bảng sessions (LLD 3.6.1). Không hợp lệ → 401 SESSION_INVALID.
 * Danh tính người dùng chỉ lấy từ đây (LLD C-08, HLD G-03).
 */
import type { CookieOptions, RequestHandler, Response } from 'express';
import { parse } from 'cookie';
import type { AppContext } from '../context';
import type { AuthService } from '../modules/auth/auth.service';
import type { SessionRecord } from '../storage/repositories/sessions.repo';
import { AppError } from './errors';

export const SESSION_COOKIE = 'sid';

export function readSessionToken(cookieHeader: string | undefined): string | undefined {
  return cookieHeader ? parse(cookieHeader)[SESSION_COOKIE] : undefined;
}

/** Cờ cookie theo LLD C-04 */
export function sessionCookieOptions(ctx: AppContext, maxAgeMs: number): CookieOptions {
  return { httpOnly: true, sameSite: 'strict', path: '/', secure: ctx.config.cookieSecure, maxAge: maxAgeMs };
}

export function requireSession(auth: AuthService): RequestHandler {
  return async (req, res, next) => {
    const session = await auth.validateSession(readSessionToken(req.headers.cookie));
    if (!session) throw new AppError('SESSION_INVALID');
    res.locals.session = session;
    next();
  };
}

export function currentSession(res: Response): SessionRecord {
  const s = res.locals.session as SessionRecord | undefined;
  if (!s) throw new AppError('SESSION_INVALID');
  return s;
}
