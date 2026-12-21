/**
 * Middleware bắt tay Socket.IO (LLD 3.5.1, 3.6.1): kiểm tra Origin rồi kiểm tra phiên từ cookie sid.
 * Sai thì trả connect_error kèm err.data = { code }.
 */
import type { Socket } from 'socket.io';
import type { SocketErrorData } from '@chat/shared';
import type { AppContext } from '../context';
import { readSessionToken } from '../http/requireSession';
import type { AuthService } from '../modules/auth/auth.service';

type Next = (err?: Error) => void;

function socketError(code: SocketErrorData['code']): Error {
  const err = new Error(code) as Error & { data: SocketErrorData };
  err.data = { code };
  return err;
}

export function checkOrigin(ctx: AppContext) {
  return (socket: Socket, next: Next) => {
    const origin = socket.handshake.headers.origin;
    if (origin !== ctx.config.allowedOrigin) {
      ctx.log.warn('socket_origin_rejected', {});
      return next(socketError('ORIGIN_NOT_ALLOWED'));
    }
    next();
  };
}

export function authenticateSocket(auth: AuthService) {
  return (socket: Socket, next: Next) => {
    auth
      .validateSession(readSessionToken(socket.handshake.headers.cookie))
      .then((session) => {
        if (!session) return next(socketError('SESSION_INVALID'));
        socket.data.session = session;
        next();
      })
      .catch(() => next(socketError('SESSION_INVALID')));
  };
}
