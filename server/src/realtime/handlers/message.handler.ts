/**
 * Sự kiện `message:send` (LLD 3.5.2, 3.6.1, 3.7.2) – CH-02.
 * Thứ tự: phiên còn hợp lệ (tra lại mỗi lần gửi) → validation → INSERT có điều kiện thành viên → phát.
 * Người gửi luôn là userId của PHIÊN; mọi trường senderId trong payload bị bỏ qua (LLD C-08).
 */
import type { Socket } from 'socket.io';
import { ERROR_CODES, type SendAck } from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { readSessionToken } from '../../http/requireSession';
import type { AuthService } from '../../modules/auth/auth.service';
import type { ChatService } from '../../modules/chat/chat.service';

type FailCode = Extract<SendAck, { ok: false }>['error']['code'];
const ACK_CODES: readonly FailCode[] = [
  'VALIDATION_ERROR',
  'MESSAGE_EMPTY',
  'MESSAGE_TOO_LONG',
  'CONVERSATION_NOT_FOUND',
  'SESSION_INVALID',
  'INTERNAL_ERROR',
];

const fail = (code: FailCode): SendAck => ({ ok: false, error: { code, messageKey: ERROR_CODES[code].messageKey } });

export function registerMessageHandler(socket: Socket, ctx: AppContext, auth: AuthService, chat: ChatService): void {
  socket.on('message:send', async (payload: unknown, ack?: unknown) => {
    const reply = (a: SendAck) => {
      if (typeof ack === 'function') ack(a);
    };
    try {
      const session = await auth.validateSession(readSessionToken(socket.handshake.headers.cookie));
      if (!session) {
        reply(fail('SESSION_INVALID'));
        socket.disconnect(true);
        return;
      }
      const { message, duplicate } = await chat.sendMessage(session.userId, payload);
      reply({ ok: true, message, duplicate });
    } catch (err) {
      if (err instanceof AppError && (ACK_CODES as readonly string[]).includes(err.code)) {
        reply(fail(err.code as FailCode));
        return;
      }
      ctx.log.error('message_send_failed', { error: err instanceof Error ? err.name : 'unknown' });
      reply(fail('INTERNAL_ERROR'));
    }
  });
}
