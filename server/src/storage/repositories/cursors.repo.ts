/**
 * Truy cập bảng message_read_cursors – "mốc đã đọc" của từng người trong từng hội thoại (SRS TB-01 R4).
 * Số chưa đọc = số tin 'text' của NGƯỜI KHÁC có id > mốc, đếm tối đa 100 (LLD 3.7.4; ERD 3.6 Q4).
 */
import { sql } from 'kysely';
import { UNREAD_CAP } from '@chat/shared';
import type { Db } from '../db';
import { greatest } from '../dialect';

export function cursorsRepo(db: Db) {
  return {
    async insertMany(tx: Db, conversationId: number, userIds: number[], now: string): Promise<void> {
      await tx
        .insertInto('message_read_cursors')
        .values(userIds.map((userId) => ({ conversation_id: conversationId, user_id: userId, updated_at: now })))
        .execute();
    },

    /** Mốc đọc của người vừa được thêm vào nhóm = tin cuối hiện tại, để tin cũ không bị tính chưa đọc (TB-01 R7). */
    async insertAt(tx: Db, conversationId: number, userId: number, lastReadMessageId: number, now: string) {
      await tx
        .insertInto('message_read_cursors')
        .values({ conversation_id: conversationId, user_id: userId, last_read_message_id: lastReadMessageId, updated_at: now })
        .execute();
    },

    /** Số chưa đọc của `me` theo từng hội thoại mà `me` có mốc đọc. */
    async unreadByConversation(me: number): Promise<Map<number, number>> {
      const { rows } = await sql<{ conversation_id: number; unread: number }>`
        SELECT rc.conversation_id,
               (SELECT count(*) FROM (SELECT 1 FROM messages m
                  WHERE m.conversation_id = rc.conversation_id AND m.id > rc.last_read_message_id
                    AND m.type = 'text' AND m.sender_id <> ${me} LIMIT ${UNREAD_CAP}) AS capped) AS unread
        FROM message_read_cursors rc
        WHERE rc.user_id = ${me}`.execute(db);
      return new Map(rows.map((r) => [r.conversation_id, Number(r.unread)]));
    },

    /**
     * Đánh dấu đã đọc: mốc CHỈ TĂNG (max), và tin phải thuộc đúng hội thoại (ERD Q5).
     * Trả false khi không cập nhật được dòng nào (tin không thuộc hội thoại).
     */
    async advance(me: number, conversationId: number, messageId: number, now: string): Promise<boolean> {
      const res = await sql`
        UPDATE message_read_cursors
        SET last_read_message_id = ${greatest(db, sql<number>`last_read_message_id`, messageId)}, updated_at = ${now}
        WHERE conversation_id = ${conversationId} AND user_id = ${me}
          AND EXISTS (SELECT 1 FROM messages WHERE id = ${messageId} AND conversation_id = ${conversationId})`.execute(
        db,
      );
      return Number(res.numAffectedRows ?? 0) > 0;
    },
  };
}

export type CursorsRepo = ReturnType<typeof cursorsRepo>;
