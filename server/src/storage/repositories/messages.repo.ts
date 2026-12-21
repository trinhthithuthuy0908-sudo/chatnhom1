/**
 * Truy cập bảng messages (CH-02, CH-03). Đổi snake_case ↔ camelCase chỉ ở đây (LLD C-02).
 */
import { sql } from 'kysely';
import type { MessageDTO } from '@chat/shared';
import type { Db } from '../db';
import { forShare } from '../dialect';

type MessageRow = {
  id: number;
  conversation_id: number;
  type: 'text' | 'system';
  content: string;
  system_event: MessageDTO['systemEvent'];
  client_msg_id: string | null;
  created_at: string;
  sender_id: number | null;
  sender_username: string | null;
  sender_display_name: string | null;
};

/** `clientMessageId` chỉ trả về trong tin của chính người đang xem (LLD 3.4.2). */
export function toMessageDTO(r: MessageRow, viewerId: number): MessageDTO {
  return {
    id: r.id,
    conversationId: r.conversation_id,
    type: r.type,
    sender:
      r.sender_id === null
        ? null
        : { id: r.sender_id, username: r.sender_username ?? '', displayName: r.sender_display_name ?? '' },
    content: r.content,
    systemEvent: r.system_event,
    clientMessageId: r.sender_id === viewerId ? r.client_msg_id : null,
    createdAt: r.created_at,
  };
}

export function messagesRepo(db: Db) {
  const baseSelect = (tx: Db) =>
    tx
      .selectFrom('messages as m')
      .leftJoin('users as u', 'u.id', 'm.sender_id')
      .select([
        'm.id',
        'm.conversation_id',
        'm.type',
        'm.content',
        'm.system_event',
        'm.client_msg_id',
        'm.created_at',
        'm.sender_id',
        'u.username as sender_username',
        'u.display_name as sender_display_name',
      ]);

  return {
    /**
     * Lưu tin CHỈ KHI `senderId` là thành viên hiện tại; trùng (sender_id, client_msg_id) thì không lưu thêm
     * (LLD 3.7.2 bước 3). Trả undefined khi không lưu được dòng nào.
     */
    async insertTextIfMember(
      tx: Db,
      m: { conversationId: number; senderId: number; content: string; clientMessageId: string; now: string },
    ): Promise<{ id: number; created_at: string } | undefined> {
      const { rows } = await sql<{ id: number; created_at: string }>`
        INSERT INTO messages (conversation_id, sender_id, type, content, client_msg_id, created_at)
        SELECT ${m.conversationId}, ${m.senderId}, 'text', ${m.content}, ${m.clientMessageId}, ${m.now}
        WHERE EXISTS (SELECT 1 FROM conversation_members
                      WHERE conversation_id = ${m.conversationId} AND user_id = ${m.senderId}
                      ${forShare(tx)})
        ON CONFLICT (sender_id, client_msg_id) DO NOTHING
        RETURNING id, created_at`.execute(tx);
      return rows[0];
    },

    /** Tin hệ thống (NH-04): sender_id NULL, không bao giờ tính vào chưa đọc (truy vấn đếm lọc type = 'text'). */
    async insertSystem(
      tx: Db,
      m: {
        conversationId: number;
        content: string;
        event: NonNullable<MessageDTO['systemEvent']>;
        actorId: number;
        targetId: number | null;
        now: string;
      },
    ): Promise<{ id: number; created_at: string }> {
      return tx
        .insertInto('messages')
        .values({
          conversation_id: m.conversationId,
          sender_id: null,
          type: 'system',
          content: m.content,
          system_event: m.event,
          system_actor_id: m.actorId,
          system_target_id: m.targetId,
          created_at: m.now,
        })
        .returning(['id', 'created_at'])
        .executeTakeFirstOrThrow();
    },

    /** Tin đã lưu ở lần gửi trước với cùng clientMessageId (LLD 3.9). */
    async findIdByClientId(
      tx: Db,
      senderId: number,
      clientMessageId: string,
      conversationId: number,
    ): Promise<number | undefined> {
      const row = await tx
        .selectFrom('messages')
        .select('id')
        .where('sender_id', '=', senderId)
        .where('client_msg_id', '=', clientMessageId)
        .where('conversation_id', '=', conversationId)
        .executeTakeFirst();
      return row?.id;
    },

    async getDTO(id: number, viewerId: number): Promise<MessageDTO | undefined> {
      const row = await baseSelect(db).where('m.id', '=', id).executeTakeFirst();
      return row ? toMessageDTO(row as MessageRow, viewerId) : undefined;
    },

    /**
     * Phân trang theo con trỏ id (LLD 3.7.3). Lấy thêm 1 dòng để biết còn tin hay không.
     * Kết quả trả về luôn xếp TĂNG DẦN theo id.
     */
    async page(
      conversationId: number,
      viewerId: number,
      p: { before?: number; after?: number; limit: number },
    ): Promise<{ items: MessageDTO[]; hasMore: boolean }> {
      let q = baseSelect(db).where('m.conversation_id', '=', conversationId);
      if (p.after !== undefined) {
        q = q.where('m.id', '>', p.after).orderBy('m.id', 'asc');
      } else {
        if (p.before !== undefined) q = q.where('m.id', '<', p.before);
        q = q.orderBy('m.id', 'desc');
      }
      const rows = (await q.limit(p.limit + 1).execute()) as MessageRow[];
      const hasMore = rows.length > p.limit;
      const kept = rows.slice(0, p.limit);
      if (p.after === undefined) kept.reverse();
      return { items: kept.map((r) => toMessageDTO(r, viewerId)), hasMore };
    },
  };
}

export type MessagesRepo = ReturnType<typeof messagesRepo>;
