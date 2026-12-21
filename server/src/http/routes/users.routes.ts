/** /api/users – A7 tìm người dùng (TK-06). Chỉ trả trường của UserPublic (AP-04). */
import { Router } from 'express';
import type { SearchUsersResponse } from '@chat/shared';
import type { AuthService } from '../../modules/auth/auth.service';
import type { UsersService } from '../../modules/users/users.service';
import { currentSession, requireSession } from '../requireSession';

export function usersRoutes(auth: AuthService, users: UsersService): Router {
  const r = Router();
  r.use(requireSession(auth));

  r.get('/', async (req, res) => {
    const items = await users.search(currentSession(res).userId, req.query.q);
    res.json({ items } satisfies SearchUsersResponse);
  });

  return r;
}
