/**
 * Tạo Express app: JSON, gắn routes, phục vụ tệp SPA đã đóng gói (HLD P-01, ADR-04).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express, { type Express } from 'express';
import { SOCKET_PATH } from '@chat/shared';
import type { AppContext } from './context';
import { apiNotFound, errorHandler } from './http/errors';
import { anonGroupsRoutes, anonInvitesRoutes } from './http/routes/anon.routes';
import { authRoutes } from './http/routes/auth.routes';
import { conversationsRoutes } from './http/routes/conversations.routes';
import { meRoutes } from './http/routes/me.routes';
import { usersRoutes } from './http/routes/users.routes';
import { createAnonService, type AnonService } from './modules/anon/anon.service';
import { createAuthService, type AuthService } from './modules/auth/auth.service';
import { createChatService, type ChatService } from './modules/chat/chat.service';
import { createGroupsService } from './modules/groups/groups.service';
import { createNotificationsService } from './modules/notifications/notifications.service';
import { createUsersService } from './modules/users/users.service';

export type CreatedApp = { app: Express; auth: AuthService; chat: ChatService; anon: AnonService };

export function createApp(ctx: AppContext, opts: { clientDistDir?: string } = {}): CreatedApp {
  const auth = createAuthService(ctx);
  const users = createUsersService(ctx);
  const notifications = createNotificationsService(ctx);
  const chat = createChatService(ctx, notifications);
  const groups = createGroupsService(ctx, chat, notifications);
  const anon = createAnonService(ctx);
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Nhật ký truy cập: chỉ phương thức, đường dẫn (bỏ query), mã trạng thái – không ghi body (HLD G-06)
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      ctx.log.debug('http', {
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        ms: Date.now() - started,
      });
    });
    next();
  });

  // A18 – không chạm vào dữ liệu người dùng
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRoutes(ctx, auth));
  app.use('/api/me', meRoutes(auth, users));
  app.use('/api/users', usersRoutes(auth, users));
  app.use('/api/conversations', conversationsRoutes(auth, chat, notifications, groups));
  // AD – Nhóm chat ẩn danh (LLD 3.14.1): gắn TRƯỚC apiNotFound
  app.use('/api/anon-groups', anonGroupsRoutes(auth, anon));
  app.use('/api/anon-invites', anonInvitesRoutes(auth, anon));
  app.use('/api', apiNotFound);

  // Chế độ một cổng: phục vụ giao diện đã đóng gói, mọi đường dẫn khác trả index.html (SPA)
  const dist = opts.clientDistDir;
  if (dist && existsSync(join(dist, 'index.html'))) {
    app.use(express.static(dist, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith(SOCKET_PATH)) return next();
      res.sendFile(join(dist, 'index.html'));
    });
  }

  app.use(errorHandler(ctx.log));
  return { app, auth, chat, anon };
}
