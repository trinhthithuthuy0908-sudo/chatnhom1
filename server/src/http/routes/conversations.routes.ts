/**
 * /api/conversations – A8 đến A12 (CH-01, CH-03, CH-06, TB-01) và A13 đến A17 (NH-01, NH-03, NH-04).
 * Gửi tin KHÔNG qua REST mà qua sự kiện Socket.IO `message:send` (FRS-08 bước 6).
 * Mọi đường dẫn có `:id` đi qua `requireMember` TRƯỚC: người ngoài luôn nhận 404, không bao giờ 403.
 */
import { Router } from 'express';
import { idParam, markReadSchema } from '@chat/shared';
import type { AuthService } from '../../modules/auth/auth.service';
import type { ChatService } from '../../modules/chat/chat.service';
import type { GroupsService } from '../../modules/groups/groups.service';
import type { NotificationsService } from '../../modules/notifications/notifications.service';
import { AppError } from '../errors';
import { currentConversationId, requireMember } from '../requireMember';
import { currentSession, requireSession } from '../requireSession';

export function conversationsRoutes(
  auth: AuthService,
  chat: ChatService,
  notifications: NotificationsService,
  groups: GroupsService,
): Router {
  const r = Router();
  r.use(requireSession(auth));
  const member = requireMember(chat);

  // A8 – mở hoặc tạo hội thoại 1-1
  r.post('/direct', async (req, res) => {
    const result = await chat.openDirect(currentSession(res).userId, req.body);
    res.status(result.created ? 201 : 200).json(result);
  });

  // A9 – danh sách hội thoại + số chưa đọc
  r.get('/', async (_req, res) => {
    res.json(await chat.listConversations(currentSession(res).userId));
  });

  // A10 – chi tiết hội thoại
  r.get('/:id', member, async (_req, res) => {
    res.json(await chat.getConversation(currentSession(res).userId, currentConversationId(res)));
  });

  // A11 – lịch sử tin, 50 tin mỗi lần
  r.get('/:id/messages', member, async (req, res) => {
    res.json(await chat.listMessages(currentSession(res).userId, currentConversationId(res), req.query));
  });

  // A12 – đánh dấu đã đọc
  r.post('/:id/read', member, async (req, res) => {
    const parsed = markReadSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError('VALIDATION_ERROR');
    res.json(
      await notifications.markRead(currentSession(res).userId, currentConversationId(res), parsed.data.lastReadMessageId),
    );
  });

  // A13 – tạo nhóm
  r.post('/group', async (req, res) => {
    res.status(201).json(await groups.createGroup(currentSession(res).userId, req.body));
  });

  // A14 – đổi tên nhóm (trưởng nhóm)
  r.patch('/:id', member, async (req, res) => {
    res.json(await groups.renameGroup(currentSession(res).userId, currentConversationId(res), req.body));
  });

  // A15 – thêm thành viên (trưởng nhóm)
  r.post('/:id/members', member, async (req, res) => {
    res.status(201).json(await groups.addMember(currentSession(res).userId, currentConversationId(res), req.body));
  });

  // A16 – xóa thành viên (trưởng nhóm)
  r.delete('/:id/members/:userId', member, async (req, res) => {
    const userId = idParam.safeParse(req.params.userId);
    if (!userId.success) throw new AppError('VALIDATION_ERROR');
    await groups.removeMember(currentSession(res).userId, currentConversationId(res), userId.data);
    res.status(204).end();
  });

  // A17 – rời nhóm (thành viên thường)
  r.post('/:id/leave', member, async (_req, res) => {
    await groups.leaveGroup(currentSession(res).userId, currentConversationId(res));
    res.status(204).end();
  });

  return r;
}
