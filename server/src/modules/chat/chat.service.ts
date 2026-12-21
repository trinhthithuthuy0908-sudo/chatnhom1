/**
 * Module chat (HLD 3.6.1): kiểm tra thành viên, mở hội thoại 1-1, gửi tin, lịch sử, danh sách hội thoại.
 * Mã yêu cầu: CH-01, CH-02, CH-03, CH-06. Tham số `me` LUÔN lấy từ phiên (LLD C-08).
 */
import {
  MESSAGE_PAGE_SIZE,
  checkMessageContent,
  listMessagesQuerySchema,
  openDirectSchema,
  sendMessageSchema,
  type ConversationDetailResponse,
  type ListConversationsResponse,
  type MessageDTO,
  type MessagePage,
  type OpenDirectResponse,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { withTx } from '../../storage/tx';
import type { Membership } from '../../storage/repositories/members.repo';
import type { NotificationsService } from '../notifications/notifications.service';

export function createChatService(ctx: AppContext, notifications: NotificationsService) {
  const { users, conversations, members, messages, cursors } = ctx.repos;
  const nowIso = () => ctx.clock().toISOString();

  /** LLD 3.6.2 – người ngoài và hội thoại không tồn tại nhận CÙNG MỘT lỗi 404 (SRS GR-03). */
  async function assertMember(conversationId: number, me: number): Promise<Membership> {
    const row = await members.find(conversationId, me);
    if (!row) {
      ctx.log.warn('access_denied', { userId: me, conversationId }); // không ghi nội dung tin (UC U-08)
      throw new AppError('CONVERSATION_NOT_FOUND');
    }
    return row;
  }

  return {
    assertMember,

    /** A8 – CH-01: mở hoặc tạo hội thoại 1-1, không tạo trùng (LLD 3.7.1). */
    async openDirect(me: number, input: unknown): Promise<OpenDirectResponse> {
      const parsed = openDirectSchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const otherId = parsed.data.userId;
      if (otherId === me) throw new AppError('SELF_CONVERSATION');
      if (!(await users.findById(otherId))) throw new AppError('USER_NOT_FOUND');

      const low = Math.min(me, otherId);
      const high = Math.max(me, otherId);
      const now = nowIso();
      // Hai lớp chống trùng: UNIQUE(low, high) trong CSDL + ON CONFLICT DO NOTHING trong giao dịch ghi
      const { id, created } = await withTx(ctx.db, async (tx) => {
        const newId = await conversations.insertDirectIfAbsent(tx, low, high, me, now);
        if (newId !== undefined) {
          await members.insertMany(
            tx,
            [
              { conversationId: newId, userId: low, role: 'member' },
              { conversationId: newId, userId: high, role: 'member' },
            ],
            now,
          );
          await cursors.insertMany(tx, newId, [low, high], now);
          return { id: newId, created: true };
        }
        const existing = await conversations.findDirectId(tx, low, high);
        if (existing === undefined) throw new Error('direct conversation vanished');
        return { id: existing, created: false };
      });
      if (created) ctx.log.info('conversation_created', { conversationId: id, type: 'direct' });
      const conversation = await conversations.summaryFor(me, id);
      if (!conversation) throw new Error('summary missing');
      return { conversation, created };
    },

    /** A9 – CH-06, TB-01: danh sách theo tin mới nhất kèm số chưa đọc và tổng. */
    async listConversations(me: number): Promise<ListConversationsResponse> {
      const items = await conversations.listForUser(me);
      const totalUnread = items.reduce((sum, c) => sum + c.unread, 0);
      return { items, totalUnread };
    },

    /** A10 – gọi sau requireMember */
    async getConversation(me: number, conversationId: number): Promise<ConversationDetailResponse> {
      const conversation = await conversations.summaryFor(me, conversationId);
      if (!conversation) throw new AppError('CONVERSATION_NOT_FOUND');
      return { conversation, members: await members.list(conversationId) };
    },

    /** A11 – CH-03: 50 tin mỗi lần theo con trỏ id (LLD 3.7.3). Gọi sau requireMember. */
    async listMessages(me: number, conversationId: number, query: unknown): Promise<MessagePage> {
      const parsed = listMessagesQuerySchema.safeParse(query);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR');
      const { before, after, limit = MESSAGE_PAGE_SIZE } = parsed.data;
      const { items, hasMore } = await messages.page(conversationId, me, { before, after, limit });
      const nextBefore = hasMore && after === undefined && items.length > 0 ? items[0]!.id : null;
      return { items, hasMore, nextBefore };
    },

    /**
     * `message:send` – CH-02 (LLD 3.7.2): kiểm tra → LƯU → rồi mới PHÁT.
     * `me` là userId của phiên (không bao giờ đọc senderId từ payload).
     */
    async sendMessage(me: number, input: unknown): Promise<{ message: MessageDTO; duplicate: boolean }> {
      const parsed = sendMessageSchema.safeParse(input);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR');
      const { conversationId, content, clientMessageId } = parsed.data;
      const contentError = checkMessageContent(content);
      if (contentError) throw new AppError(contentError);

      const now = nowIso();
      const result = await withTx(ctx.db, async (tx) => {
        const row = await messages.insertTextIfMember(tx, { conversationId, senderId: me, content, clientMessageId, now });
        if (row) {
          await conversations.setLastMessage(tx, conversationId, row.id, row.created_at);
          return { id: row.id, duplicate: false };
        }
        // Không lưu được dòng nào: hoặc là tin gửi lại, hoặc không phải thành viên
        const dupId = await messages.findIdByClientId(tx, me, clientMessageId, conversationId);
        if (dupId !== undefined && (await members.find(conversationId, me, tx))) {
          return { id: dupId, duplicate: true };
        }
        ctx.log.warn('access_denied', { userId: me, conversationId, via: 'message:send' });
        throw new AppError('CONVERSATION_NOT_FOUND');
      });
      // Giao dịch đã COMMIT ở trên: tin đã nằm trong CSDL trước khi phát
      const message = await messages.getDTO(result.id, me);
      if (!message) throw new Error('message missing after commit');
      if (!result.duplicate) {
        const recipients = await notifications.fanOutMessage(message);
        await notifications.pushUnread(
          recipients.filter((id) => id !== me),
          conversationId,
        );
      }
      return { message, duplicate: result.duplicate };
    },
  };
}

export type ChatService = ReturnType<typeof createChatService>;
