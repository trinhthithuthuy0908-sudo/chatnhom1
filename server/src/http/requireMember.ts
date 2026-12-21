/**
 * Middleware: kiểm tra `:id` là số nguyên dương rồi gọi chat.assertMember(:id, me) (LLD 3.6.1).
 * Người ngoài và hội thoại không tồn tại nhận cùng 404 CONVERSATION_NOT_FOUND (SRS GR-03).
 */
import type { RequestHandler, Response } from 'express';
import { idParam } from '@chat/shared';
import type { ChatService } from '../modules/chat/chat.service';
import { AppError } from './errors';
import { currentSession } from './requireSession';

export function requireMember(chat: ChatService): RequestHandler {
  return async (req, res, next) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success) throw new AppError('VALIDATION_ERROR');
    await chat.assertMember(id.data, currentSession(res).userId);
    res.locals.conversationId = id.data;
    next();
  };
}

export function currentConversationId(res: Response): number {
  return res.locals.conversationId as number;
}
