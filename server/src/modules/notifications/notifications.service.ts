/**
 * Module notifications (HLD 3.6.1): số chưa đọc, đánh dấu đã đọc, phát sự kiện tới thành viên.
 * Mã yêu cầu: TB-01, CH-06 (và CH-02 cho phần phát `message:new`).
 */
import type {
  ConversationRemovedPayload,
  ConversationUpdatedPayload,
  MarkReadResponse,
  MemberChangedPayload,
  MessageDTO,
  MessageNewPayload,
  UnreadUpdatePayload,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';

export function createNotificationsService(ctx: AppContext) {
  const { cursors, members, conversations } = ctx.repos;

  async function unreadCounts(me: number): Promise<{ byConversation: Map<number, number>; total: number }> {
    const byConversation = await cursors.unreadByConversation(me);
    let total = 0;
    for (const n of byConversation.values()) total += n;
    return { byConversation, total };
  }

  /** Tính lại unread của từng người rồi gửi `unread:update` tới phòng user:<id> của họ (LLD 3.7.4). */
  async function pushUnread(userIds: number[], conversationId: number): Promise<void> {
    for (const userId of userIds) {
      const { byConversation, total } = await unreadCounts(userId);
      ctx.realtime.emitToUser(userId, 'unread:update', {
        conversationId,
        unread: byConversation.get(conversationId) ?? 0,
        totalUnread: total,
      } satisfies UnreadUpdatePayload);
    }
  }

  return {
    unreadCounts,
    pushUnread,

    /**
     * Phát `message:new` tới phòng user:<id> của MỌI thành viên hiện tại, lấy danh sách TẠI THỜI ĐIỂM PHÁT
     * (LLD 3.6.1). Người ngoài không nằm trong danh sách nên không nhận được gì. Trả về id người nhận.
     * `clientMessageId` chỉ gửi cho chính người gửi (LLD 3.4.2).
     */
    async fanOutMessage(message: MessageDTO): Promise<number[]> {
      const recipients = await members.userIds(message.conversationId);
      for (const userId of recipients) {
        const forViewer: MessageDTO =
          message.sender?.id === userId ? message : { ...message, clientMessageId: null };
        ctx.realtime.emitToUser(userId, 'message:new', { message: forViewer } satisfies MessageNewPayload);
      }
      return recipients;
    },

    /**
     * `conversation:updated` tới từng người trong `userIds`, mỗi người nhận bản tóm tắt theo góc nhìn
     * của chính họ (myRole, unread). Người không còn là thành viên thì bỏ qua.
     */
    async emitConversationUpdated(conversationId: number, userIds: number[]): Promise<void> {
      for (const userId of userIds) {
        const conversation = await conversations.summaryFor(userId, conversationId);
        if (conversation) {
          ctx.realtime.emitToUser(userId, 'conversation:updated', { conversation } satisfies ConversationUpdatedPayload);
        }
      }
    },

    /** `member:changed` tới mọi thành viên HIỆN TẠI (lấy tại thời điểm phát). */
    async emitMemberChanged(conversationId: number): Promise<void> {
      const list = await members.list(conversationId);
      const payload: MemberChangedPayload = { conversationId, members: list };
      for (const m of list) ctx.realtime.emitToUser(m.user.id, 'member:changed', payload);
    },

    /** `conversation:removed` tới mọi kết nối của người bị xóa / người rời – không kèm nội dung tin (FRS-13). */
    emitRemoved(userId: number, conversationId: number, reason: ConversationRemovedPayload['reason']): void {
      ctx.realtime.emitToUser(userId, 'conversation:removed', { conversationId, reason } satisfies ConversationRemovedPayload);
    },

    /** A12 – mốc đã đọc chỉ tăng; tin không thuộc hội thoại → 400 INVALID_READ_CURSOR. Gọi sau requireMember. */
    async markRead(me: number, conversationId: number, lastReadMessageId: number): Promise<MarkReadResponse> {
      const ok = await cursors.advance(me, conversationId, lastReadMessageId, ctx.clock().toISOString());
      if (!ok) throw new AppError('INVALID_READ_CURSOR');
      const { byConversation, total } = await unreadCounts(me);
      const result: MarkReadResponse = {
        conversationId,
        unread: byConversation.get(conversationId) ?? 0,
        totalUnread: total,
      };
      // Đọc ở một tab thì các tab khác của cùng tài khoản cũng cập nhật (FRS-15)
      ctx.realtime.emitToUser(me, 'unread:update', result satisfies UnreadUpdatePayload);
      return result;
    },
  };
}

export type NotificationsService = ReturnType<typeof createNotificationsService>;
