/**
 * Module groups (HLD 3.6.1; LLD 3.7.5): tạo nhóm, thêm/xóa thành viên, rời nhóm, đổi tên.
 * Mã yêu cầu: NH-01, NH-03, NH-04 (NH-02 dùng chung đường gửi tin của chat.service).
 *
 * Quy tắc chung:
 * - `me` LUÔN lấy từ phiên (LLD C-08).
 * - Thứ tự kiểm tra quyền: thành viên (404) → là nhóm (400) → vai trò (403). Người ngoài KHÔNG BAO GIỜ
 *   nhận 403 (SRS GR-03; LLD 3.6.1).
 * - Thay đổi thành viên/tên và tin hệ thống nằm trong CÙNG MỘT giao dịch: lỗi ở đâu thì hủy toàn bộ (UC U-07).
 * - Sự kiện realtime chỉ phát SAU khi giao dịch đã COMMIT, tới danh sách thành viên tại thời điểm phát.
 * - Tên trong tin hệ thống là tên hiển thị TẠI THỜI ĐIỂM xảy ra sự kiện (FRS-14).
 */
import {
  GROUP_MIN_OTHER_MEMBERS,
  addMemberSchema,
  createGroupSchema,
  renameGroupSchema,
  type AddMemberResponse,
  type GroupConversationResponse,
  type MessageDTO,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { isUniqueViolation, type Db } from '../../storage/db';
import { withTx } from '../../storage/tx';
import type { ChatService } from '../chat/chat.service';
import type { NotificationsService } from '../notifications/notifications.service';

type SystemEvent = NonNullable<MessageDTO['systemEvent']>;

/** Câu tin hệ thống – FRS-14 / F-13 (nguyên văn) */
export const systemText = {
  memberAdded: (actor: string, target: string) => `${actor} đã thêm ${target} vào nhóm`,
  memberRemoved: (actor: string, target: string) => `${actor} đã xóa ${target} khỏi nhóm`,
  memberLeft: (actor: string) => `${actor} đã rời nhóm`,
  groupRenamed: (actor: string, name: string) => `${actor} đã đổi tên nhóm thành “${name}”`,
};

export function createGroupsService(ctx: AppContext, chat: ChatService, notifications: NotificationsService) {
  const { users, conversations, members, messages, cursors } = ctx.repos;
  const nowIso = () => ctx.clock().toISOString();

  /** LLD 3.6.2 requireOwner: thành viên (404) → là nhóm (400) → trưởng nhóm (403). */
  async function requireOwner(conversationId: number, me: number): Promise<void> {
    const m = await chat.assertMember(conversationId, me);
    if (m.type !== 'group') throw new AppError('NOT_A_GROUP');
    if (m.role !== 'owner') throw new AppError('NOT_GROUP_OWNER');
  }

  async function displayName(userId: number): Promise<string> {
    const u = await users.findById(userId);
    if (!u) throw new AppError('MEMBER_NOT_FOUND');
    return u.displayName;
  }

  /** Trong giao dịch: INSERT tin hệ thống + cập nhật tin cuối của hội thoại. */
  async function addSystemMessage(
    tx: Db,
    conversationId: number,
    event: SystemEvent,
    content: string,
    actorId: number,
    targetId: number | null,
  ): Promise<number> {
    const now = nowIso();
    const row = await messages.insertSystem(tx, { conversationId, content, event, actorId, targetId, now });
    await conversations.setLastMessage(tx, conversationId, row.id, row.created_at);
    return row.id;
  }

  /** Sau COMMIT: phát tin hệ thống tới thành viên HIỆN TẠI (tin hệ thống không có người gửi nên không phụ thuộc người xem). */
  async function publishSystemMessage(messageId: number): Promise<void> {
    const message = await messages.getDTO(messageId, 0);
    if (!message) throw new Error('system message missing after commit');
    await notifications.fanOutMessage(message);
  }

  return {
    requireOwner,

    /** A13 – NH-01: tên 1–100 ký tự; ≥ 2 người KHÁC người tạo sau khi bỏ trùng; người tạo là trưởng nhóm. */
    async createGroup(me: number, input: unknown): Promise<GroupConversationResponse> {
      const parsed = createGroupSchema.safeParse(input);
      if (!parsed.success) {
        const nameIssue = parsed.error.issues.some((i) => i.path[0] === 'name');
        if (nameIssue) throw new AppError('GROUP_NAME_INVALID', { fields: { name: 'E-NH01-01' } });
        throw AppError.fromZod(parsed.error);
      }
      const { name } = parsed.data;
      const memberIds = [...new Set(parsed.data.memberIds)];
      if (memberIds.includes(me)) throw new AppError('VALIDATION_ERROR', { fields: { memberIds: 'E-GEN-02' } });
      if (memberIds.length < GROUP_MIN_OTHER_MEMBERS) throw new AppError('GROUP_MIN_MEMBERS');
      for (const id of memberIds) {
        if (!(await users.findById(id))) throw new AppError('MEMBER_NOT_FOUND', { status: 400 });
      }

      const now = nowIso();
      // Một giao dịch: conversations → members (owner + member) → cursors (mốc 0). Không tạo tin hệ thống (NH-01 R6).
      const id = await withTx(ctx.db, async (tx) => {
        const convId = await conversations.insertGroup(tx, name, me, now);
        await members.insertMany(
          tx,
          [
            { conversationId: convId, userId: me, role: 'owner' },
            ...memberIds.map((userId) => ({ conversationId: convId, userId, role: 'member' as const })),
          ],
          now,
        );
        await cursors.insertMany(tx, convId, [me, ...memberIds], now);
        return convId;
      });
      ctx.log.info('conversation_created', { conversationId: id, type: 'group', memberCount: memberIds.length + 1 });

      // Nhóm hiện ngay trong danh sách của mọi thành viên (CH-06 R4)
      await notifications.emitConversationUpdated(id, [me, ...memberIds]);
      const conversation = await conversations.summaryFor(me, id);
      if (!conversation) throw new Error('summary missing');
      return { conversation };
    },

    /** A14 – đổi tên (trưởng nhóm) + tin hệ thống `group_renamed` */
    async renameGroup(me: number, conversationId: number, input: unknown): Promise<GroupConversationResponse> {
      await requireOwner(conversationId, me);
      const parsed = renameGroupSchema.safeParse(input);
      if (!parsed.success) throw new AppError('GROUP_NAME_INVALID', { fields: { name: 'E-NH01-01' } });
      const { name } = parsed.data;
      const actor = await displayName(me);

      const msgId = await withTx(ctx.db, async (tx) => {
        await conversations.lockForUpdate(tx, conversationId); // D-04
        await conversations.rename(tx, conversationId, name);
        return addSystemMessage(tx, conversationId, 'group_renamed', systemText.groupRenamed(actor, name), me, null);
      });

      await publishSystemMessage(msgId);
      await notifications.emitConversationUpdated(conversationId, await members.userIds(conversationId));
      const conversation = await conversations.summaryFor(me, conversationId);
      if (!conversation) throw new Error('summary missing');
      return { conversation };
    },

    /** A15 – thêm MỘT thành viên (trưởng nhóm) + tin hệ thống `member_added`; người mới đọc được toàn bộ lịch sử */
    async addMember(me: number, conversationId: number, input: unknown): Promise<AddMemberResponse> {
      await requireOwner(conversationId, me);
      const parsed = addMemberSchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const { userId } = parsed.data;
      const target = await users.findById(userId);
      if (!target) throw new AppError('MEMBER_NOT_FOUND');
      const actor = await displayName(me);

      const now = nowIso();
      const msgId = await withTx(ctx.db, async (tx) => {
        await conversations.lockForUpdate(tx, conversationId); // D-04
        try {
          await members.insertMany(tx, [{ conversationId, userId, role: 'member' }], now);
        } catch (err) {
          if (isUniqueViolation(err) || (err as { code?: string }).code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
            throw new AppError('ALREADY_MEMBER');
          }
          throw err;
        }
        // Mốc đọc = tin cuối HIỆN TẠI (COALESCE 0 khi nhóm chưa có tin) – tin cũ không tính là chưa đọc (TB-01 R7)
        const last = await conversations.lastMessageId(tx, conversationId);
        await cursors.insertAt(tx, conversationId, userId, last ?? 0, now);
        return addSystemMessage(
          tx,
          conversationId,
          'member_added',
          systemText.memberAdded(actor, target.displayName),
          me,
          userId,
        );
      });

      await notifications.emitConversationUpdated(conversationId, [userId]);
      await publishSystemMessage(msgId); // mọi thành viên, gồm cả người mới
      await notifications.emitMemberChanged(conversationId);
      return { member: { user: target, role: 'member' } };
    },

    /** A16 – xóa thành viên (trưởng nhóm) + tin hệ thống `member_removed`; người bị xóa mất quyền xem ngay */
    async removeMember(me: number, conversationId: number, targetId: number): Promise<void> {
      await requireOwner(conversationId, me);
      if (targetId === me) throw new AppError('CANNOT_REMOVE_OWNER');
      const target = await users.findById(targetId);
      if (!target) throw new AppError('MEMBER_NOT_FOUND');
      const actor = await displayName(me);

      const msgId = await withTx(ctx.db, async (tx) => {
        await conversations.lockForUpdate(tx, conversationId); // D-04
        const deleted = await members.deleteMember(tx, conversationId, targetId);
        if (deleted === 0) throw new AppError('MEMBER_NOT_FOUND');
        return addSystemMessage(
          tx,
          conversationId,
          'member_removed',
          systemText.memberRemoved(actor, target.displayName),
          me,
          targetId,
        );
      });

      notifications.emitRemoved(targetId, conversationId, 'removed');
      await publishSystemMessage(msgId); // chỉ thành viên còn lại
      await notifications.emitMemberChanged(conversationId);
    },

    /** A17 – thành viên thường tự rời + tin hệ thống `member_left`; trưởng nhóm không rời được */
    async leaveGroup(me: number, conversationId: number): Promise<void> {
      const m = await chat.assertMember(conversationId, me);
      if (m.type !== 'group') throw new AppError('NOT_A_GROUP');
      if (m.role === 'owner') throw new AppError('OWNER_CANNOT_LEAVE');
      const actor = await displayName(me);

      const msgId = await withTx(ctx.db, async (tx) => {
        await conversations.lockForUpdate(tx, conversationId); // D-04
        const deleted = await members.deleteMember(tx, conversationId, me);
        if (deleted === 0) throw new AppError('CONVERSATION_NOT_FOUND');
        return addSystemMessage(tx, conversationId, 'member_left', systemText.memberLeft(actor), me, null);
      });

      notifications.emitRemoved(me, conversationId, 'left'); // mọi tab của người rời
      await publishSystemMessage(msgId); // các thành viên còn lại
      await notifications.emitMemberChanged(conversationId);
    },
  };
}

export type GroupsService = ReturnType<typeof createGroupsService>;
