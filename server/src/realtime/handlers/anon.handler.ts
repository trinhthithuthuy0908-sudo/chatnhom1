/**
 * Sự kiện `anon:send` (LLD 3.14.5, 3.14.9.3) – AD-04, theo mẫu message.handler.ts.
 * Thứ tự: phiên còn hợp lệ (tra lại mỗi lần gửi) → mã nhóm → anon.sendMessage (thành viên → nội dung →
 * trùng mã → giới hạn tốc độ → lưu → phát). Người gửi luôn là userId của PHIÊN (LLD C-08).
 */
import type { Socket } from 'socket.io';
import { z } from 'zod';
import { ERROR_CODES, type AnonSendAck } from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { readSessionToken } from '../../http/requireSession';
import type { AnonService } from '../../modules/anon/anon.service';
import type { AuthService } from '../../modules/auth/auth.service';

type FailCode = Extract<AnonSendAck, { ok: false }>['error']['code'];
const ACK_CODES: readonly FailCode[] = [
  'VALIDATION_ERROR',
  'MESSAGE_EMPTY',
  'ANON_MESSAGE_TOO_LONG',
  'CONVERSATION_NOT_FOUND',
  'ANON_RATE_LIMITED',
  'SESSION_INVALID',
  'INTERNAL_ERROR',
];
const groupIdOf = z.object({ groupId: z.number().int().positive() });

const fail = (code: FailCode): AnonSendAck => ({ ok: false, error: { code, messageKey: ERROR_CODES[code].messageKey } });

export function registerAnonHandler(socket: Socket, ctx: AppContext, auth: AuthService, anon: AnonService): void {
  socket.on('anon:send', async (payload: unknown, ack?: unknown) => {
    const reply = (a: AnonSendAck) => {
      if (typeof ack === 'function') ack(a);
    };
    try {
      const session = await auth.validateSession(readSessionToken(socket.handshake.headers.cookie));
      if (!session) {
        reply(fail('SESSION_INVALID'));
        socket.disconnect(true);
        return;
      }
      const g = groupIdOf.safeParse(payload);
      if (!g.success) {
        reply(fail('VALIDATION_ERROR'));
        return;
      }
      const { message, duplicate } = await anon.sendMessage(session.userId, g.data.groupId, payload);
      reply({ ok: true, message, duplicate });
    } catch (err) {
      if (err instanceof AppError && (ACK_CODES as readonly string[]).includes(err.code)) {
        reply(fail(err.code as FailCode));
        return;
      }
      ctx.log.error('anon_send_failed', { error: err instanceof Error ? err.name : 'unknown' });
      reply(fail('INTERNAL_ERROR'));
    }
  });
}
