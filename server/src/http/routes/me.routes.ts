/** /api/me – A4 xem hồ sơ và hạn phiên, A5 sửa tên hiển thị, A6 đổi mật khẩu (LLD 3.4.2). */
import { Router } from 'express';
import type { MeResponse, UpdateProfileResponse } from '@chat/shared';
import type { AuthService } from '../../modules/auth/auth.service';
import type { UsersService } from '../../modules/users/users.service';
import { currentSession, requireSession } from '../requireSession';

export function meRoutes(auth: AuthService, users: UsersService): Router {
  const r = Router();
  r.use(requireSession(auth));

  // A4 – TK-03, TK-05
  r.get('/', async (_req, res) => {
    const s = currentSession(res);
    const user = await users.getProfile(s.userId);
    res.json({ user, session: { expiresAt: s.expiresAt } } satisfies MeResponse);
  });

  // A5 – TK-05
  r.put('/', async (req, res) => {
    const user = await users.updateDisplayName(currentSession(res).userId, req.body);
    res.json({ user } satisfies UpdateProfileResponse);
  });

  // A6 – TK-04, TK-02
  r.put('/password', async (req, res) => {
    await auth.changePassword(currentSession(res).userId, req.body);
    res.status(204).end();
  });

  return r;
}
