/**
 * Tạo Socket.IO server: CHỈ WebSocket (HLD ADR-03), kiểm tra Origin, xác thực phiên lúc bắt tay,
 * vào phòng user:<id> và session:<id>, tự ngắt đúng lúc phiên hết hạn (HLD H-04).
 * VS-2 thêm: message:send (trình duyệt → máy chủ), message:new và unread:update (máy chủ → phòng user:<id>).
 * AD-04 thêm: anon:send (trình duyệt → máy chủ); các sự kiện anon:* phát tới phòng user:<id> (ADR-07).
 * KHÔNG có phòng theo hội thoại và không có sự kiện nào cho trình duyệt tự xin vào phòng (HLD ADR-03):
 * người ngoài hội thoại không thể "join" để nghe lén; máy chủ tự chọn người nhận theo bảng thành viên.
 */
import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { SOCKET_PATH, type SessionEndedPayload } from '@chat/shared';
import type { AppContext } from '../context';
import type { AnonService } from '../modules/anon/anon.service';
import type { AuthService } from '../modules/auth/auth.service';
import type { ChatService } from '../modules/chat/chat.service';
import type { SessionRecord } from '../storage/repositories/sessions.repo';
import { authenticateSocket, checkOrigin } from './authenticateSocket';
import { registerAnonHandler } from './handlers/anon.handler';
import { registerMessageHandler } from './handlers/message.handler';
import type { RealtimeHub } from './hub';
import { sessionRoom, userRoom } from './rooms';

/** setTimeout không nhận quá ~24,8 ngày */
const MAX_TIMEOUT_MS = 2_147_483_647;

export function createRealtime(
  httpServer: HttpServer,
  ctx: AppContext,
  auth: AuthService,
  chat: ChatService,
  anon: AnonService,
): RealtimeHub & { io: Server; close: () => Promise<void> } {
  const io = new Server(httpServer, { path: SOCKET_PATH, transports: ['websocket'], serveClient: false });

  io.use(checkOrigin(ctx));
  io.use(authenticateSocket(auth));

  io.on('connection', (socket) => {
    const session = socket.data.session as SessionRecord;
    void socket.join(userRoom(session.userId));
    void socket.join(sessionRoom(session.id));

    const msLeft = new Date(session.expiresAt).getTime() - ctx.clock().getTime();
    const timer = setTimeout(
      () => {
        socket.emit('session:ended', { reason: 'expired' } satisfies SessionEndedPayload);
        socket.disconnect(true);
      },
      Math.min(Math.max(msLeft, 0), MAX_TIMEOUT_MS),
    );
    socket.on('disconnect', () => clearTimeout(timer));

    registerMessageHandler(socket, ctx, auth, chat);
    registerAnonHandler(socket, ctx, auth, anon);
  });

  return {
    io,
    endSession(sessionId, reason) {
      const room = sessionRoom(sessionId);
      io.to(room).emit('session:ended', { reason } satisfies SessionEndedPayload);
      io.in(room).disconnectSockets(true);
    },
    emitToUser(userId, event, payload) {
      io.to(userRoom(userId)).emit(event, payload);
    },
    close: () => new Promise<void>((resolve) => void io.close(() => resolve())),
  };
}
