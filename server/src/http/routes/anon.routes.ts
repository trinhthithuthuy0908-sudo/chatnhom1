/**
 * AD – Nhóm chat ẩn danh (LLD 3.14.4): B1–B19.
 * - /api/anon-groups: tạo, danh sách, thông tin, giải tán; tin nhắn; lời mời của nhóm; xóa thành viên, chuyển
 *   quyền, rời nhóm.
 * - /api/anon-invites: lời mời gửi tới tôi, đồng ý, từ chối.
 * Tham số `:id`, `:inviteId`, `:msgId`, `:alias` sai dạng → 404 CONVERSATION_NOT_FOUND, giống hệt nhóm không tồn tại (LLD 3.14.3).
 * Mọi kiểm tra quyền nằm trong anon.service (thành viên → trưởng nhóm), dùng lại requireSession.
 */
import { Router, type Request } from 'express';
import { idParam } from '@chat/shared';
import type { AnonService } from '../../modules/anon/anon.service';
import type { AuthService } from '../../modules/auth/auth.service';
import { AppError } from '../errors';
import { currentSession, requireSession } from '../requireSession';

/** Số nguyên dương trong đường dẫn; sai dạng → 404 (không lộ khác biệt – GR-AD-01) */
function idOf(req: Request, name: 'id' | 'inviteId' | 'msgId'): number {
  const r = idParam.safeParse(req.params[name]);
  if (!r.success) throw new AppError('CONVERSATION_NOT_FOUND');
  return r.data;
}

export function anonGroupsRoutes(auth: AuthService, anon: AnonService): Router {
  const r = Router();
  r.use(requireSession(auth));
  const me = (res: Parameters<typeof currentSession>[0]) => currentSession(res).userId;

  // B1 – tạo nhóm
  r.post('/', async (req, res) => {
    res.status(201).json(await anon.createGroup(me(res), req.body));
  });

  // B2 – danh sách nhóm của tôi
  r.get('/', async (_req, res) => {
    res.json(await anon.listGroups(me(res)));
  });

  // B3 – thông tin nhóm
  r.get('/:id', async (req, res) => {
    res.json(await anon.getGroup(me(res), idOf(req, 'id')));
  });

  // B4 – giải tán (trưởng nhóm)
  r.delete('/:id', async (req, res) => {
    await anon.dissolve(me(res), idOf(req, 'id'));
    res.status(204).end();
  });

  // B5 – tin còn hạn, 50 tin mỗi trang (AD-04)
  r.get('/:id/messages', async (req, res) => {
    res.json(await anon.listMessages(me(res), idOf(req, 'id'), req.query));
  });

  // B6 – gửi tin qua kênh yêu cầu (ngoại lệ HLD 3.4.1, R-AD-22): 201 tin mới; 200 khi trùng clientMsgId
  r.post('/:id/messages', async (req, res) => {
    const result = await anon.sendMessage(me(res), idOf(req, 'id'), req.body);
    res.status(result.duplicate ? 200 : 201).json(result);
  });

  // B7 – trưởng nhóm xóa một tin (AD-05)
  r.delete('/:id/messages/:msgId', async (req, res) => {
    await anon.deleteMessage(me(res), idOf(req, 'id'), idOf(req, 'msgId'));
    res.status(204).end();
  });

  // B8 – trưởng nhóm xóa toàn bộ hội thoại (AD-05)
  r.delete('/:id/messages', async (req, res) => {
    await anon.clearMessages(me(res), idOf(req, 'id'));
    res.status(204).end();
  });

  // B9 – mời (trưởng nhóm, 201) hoặc đề xuất (thành viên thường, luôn 202)
  r.post('/:id/invites', async (req, res) => {
    const result = await anon.invite(me(res), idOf(req, 'id'), req.body);
    res.status(result.status).json(result.body);
  });

  // B10 – lời mời đang chờ của nhóm (trưởng nhóm)
  r.get('/:id/invites', async (req, res) => {
    res.json(await anon.listGroupInvites(me(res), idOf(req, 'id')));
  });

  // B11 – duyệt đề xuất (trưởng nhóm)
  r.post('/:id/invites/:inviteId/approve', async (req, res) => {
    res.json(await anon.approve(me(res), idOf(req, 'id'), idOf(req, 'inviteId')));
  });

  // B12 – từ chối đề xuất (trưởng nhóm)
  r.post('/:id/invites/:inviteId/reject', async (req, res) => {
    await anon.reject(me(res), idOf(req, 'id'), idOf(req, 'inviteId'));
    res.status(204).end();
  });

  // B13 – hủy lời mời đang chờ (trưởng nhóm)
  r.delete('/:id/invites/:inviteId', async (req, res) => {
    await anon.cancel(me(res), idOf(req, 'id'), idOf(req, 'inviteId'));
    res.status(204).end();
  });

  // B14 – trưởng nhóm xóa thành viên theo biệt danh (AD-05); mẫu biệt danh kiểm trong service (sai → 404)
  r.delete('/:id/members/:alias', async (req, res) => {
    await anon.removeMember(me(res), idOf(req, 'id'), String(req.params.alias));
    res.status(204).end();
  });

  // B15 – chuyển quyền trưởng nhóm, có hoặc không rời (AD-06)
  r.post('/:id/transfer-owner', async (req, res) => {
    res.json(await anon.transferOwner(me(res), idOf(req, 'id'), req.body));
  });

  // B16 – thành viên thường rời nhóm (AD-06)
  r.post('/:id/leave', async (req, res) => {
    await anon.leave(me(res), idOf(req, 'id'));
    res.status(204).end();
  });

  return r;
}

export function anonInvitesRoutes(auth: AuthService, anon: AnonService): Router {
  const r = Router();
  r.use(requireSession(auth));

  // B17 – lời mời đang chờ tôi đồng ý
  r.get('/', async (_req, res) => {
    res.json(await anon.listMyInvites(currentSession(res).userId));
  });

  // B18 – đồng ý
  r.post('/:inviteId/accept', async (req, res) => {
    res.json(await anon.accept(currentSession(res).userId, idOf(req, 'inviteId')));
  });

  // B19 – từ chối
  r.post('/:inviteId/decline', async (req, res) => {
    await anon.decline(currentSession(res).userId, idOf(req, 'inviteId'));
    res.status(204).end();
  });

  return r;
}
