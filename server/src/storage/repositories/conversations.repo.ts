/**
 * Truy cập bảng conversations (CH-01, CH-06). Câu SQL tóm tắt hội thoại (ConversationSummary)
 * chỉ đọc từ các dòng conversation_members có user_id = me (LLD A9).
 */
import { sql } from 'kysely';
import { PREVIEW_LENGTH, UNREAD_CAP, type ConversationSummary } from '@chat/shared';
import type { Db } from '../db';
import { isPostgres } from '../dialect';

type SummaryRow = {
  id: number;
  type: 'direct' | 'group';
  name: string | null;
  created_at: string;
  last_message_at: string | null;
  my_role: 'owner' | 'member';
  member_count: number;
  peer_id: number | null;
  peer_username: string | null;
  peer_display_name: string | null;
  lm_id: number | null;
  lm_type: 'text' | 'system' | null;
  lm_content: string | null;
  lm_created_at: string | null;
  lm_sender_id: number | null;
  lm_sender_username: string | null;
  lm_sender_display_name: string | null;
  unread: number;
};

const toSummary = (r: SummaryRow): ConversationSummary => ({
  id: r.id,
  type: r.type,
  name: r.name,
  peer:
    r.peer_id === null ? null : { id: r.peer_id, username: r.peer_username!, displayName: r.peer_display_name! },
  memberCount: Number(r.member_count),
  myRole: r.my_role,
  lastMessage:
    r.lm_id === null
      ? null
      : {
          id: r.lm_id,
          type: r.lm_type!,
          sender:
            r.lm_sender_id === null
              ? null
              : { id: r.lm_sender_id, username: r.lm_sender_username!, displayName: r.lm_sender_display_name! },
          createdAt: r.lm_created_at!,
          // Cắt theo code point để không cắt đôi emoji (LLD 3.3)
          preview: [...r.lm_content!].slice(0, PREVIEW_LENGTH).join(''),
        },
  lastMessageAt: r.last_message_at,
  createdAt: r.created_at,
  unread: Number(r.unread),
});

export function conversationsRepo(db: Db) {
  /** Tóm tắt các hội thoại của `me`; `onlyId` để lấy một hội thoại; `listOnly` áp quy tắc hiển thị CH-01 R4. */
  async function summaries(me: number, opts: { onlyId?: number; listOnly?: boolean }): Promise<ConversationSummary[]> {
    const { rows } = await sql<SummaryRow>`
      SELECT c.id, c.type, c.name, c.created_at, c.last_message_at,
             mine.role AS my_role,
             (SELECT count(*) FROM conversation_members x WHERE x.conversation_id = c.id) AS member_count,
             p.id AS peer_id, p.username AS peer_username, p.display_name AS peer_display_name,
             lm.id AS lm_id, lm.type AS lm_type, lm.content AS lm_content, lm.created_at AS lm_created_at,
             s.id AS lm_sender_id, s.username AS lm_sender_username, s.display_name AS lm_sender_display_name,
             (SELECT count(*) FROM (SELECT 1 FROM messages m
                WHERE m.conversation_id = c.id AND m.id > COALESCE(rc.last_read_message_id, 0)
                  AND m.type = 'text' AND m.sender_id <> ${me} LIMIT ${UNREAD_CAP}) AS capped) AS unread
      FROM conversation_members mine
      JOIN conversations c ON c.id = mine.conversation_id
      LEFT JOIN users p ON c.type = 'direct'
           AND p.id = CASE WHEN c.direct_user_low_id = ${me} THEN c.direct_user_high_id ELSE c.direct_user_low_id END
      LEFT JOIN messages lm ON lm.id = c.last_message_id
      LEFT JOIN users s ON s.id = lm.sender_id
      LEFT JOIN message_read_cursors rc ON rc.conversation_id = c.id AND rc.user_id = ${me}
      WHERE mine.user_id = ${me}
        ${opts.onlyId !== undefined ? sql`AND c.id = ${opts.onlyId}` : sql``}
        ${
          // CH-01 R4: hội thoại 1-1 chỉ hiện với người kia sau khi có tin đầu tiên
          opts.listOnly ? sql`AND (c.type = 'group' OR c.last_message_id IS NOT NULL OR c.created_by = ${me})` : sql``
        }
      ORDER BY COALESCE(c.last_message_at, c.created_at) DESC, COALESCE(c.last_message_id, 0) DESC, c.id DESC`.execute(
      db,
    );
    return rows.map(toSummary);
  }

  return {
    /** INSERT hội thoại 1-1; đã có cặp (low, high) thì không làm gì và trả undefined (LLD 3.7.1). */
    async insertDirectIfAbsent(
      tx: Db,
      low: number,
      high: number,
      createdBy: number,
      now: string,
    ): Promise<number | undefined> {
      const { rows } = await sql<{ id: number }>`
        INSERT INTO conversations (type, direct_user_low_id, direct_user_high_id, created_by, created_at)
        VALUES ('direct', ${low}, ${high}, ${createdBy}, ${now})
        ON CONFLICT (direct_user_low_id, direct_user_high_id) DO NOTHING
        RETURNING id`.execute(tx);
      return rows[0]?.id;
    },

    async findDirectId(tx: Db, low: number, high: number): Promise<number | undefined> {
      const row = await tx
        .selectFrom('conversations')
        .select('id')
        .where('direct_user_low_id', '=', low)
        .where('direct_user_high_id', '=', high)
        .executeTakeFirst();
      return row?.id;
    },

    /** A13 – INSERT hội thoại nhóm, trả id */
    async insertGroup(tx: Db, name: string, createdBy: number, now: string): Promise<number> {
      const row = await tx
        .insertInto('conversations')
        .values({ type: 'group', name, created_by: createdBy, created_at: now })
        .returning('id')
        .executeTakeFirstOrThrow();
      return row.id;
    },

    /**
     * D-04 (LLD 3.10.2): đầu giao dịch thay đổi nhóm, khóa dòng hội thoại để các thay đổi trên cùng một nhóm
     * chạy lần lượt. PostgreSQL: `SELECT … FOR UPDATE`; SQLite: không cần (BEGIN IMMEDIATE đã khóa ghi).
     */
    async lockForUpdate(tx: Db, conversationId: number): Promise<void> {
      if (!isPostgres(tx)) return;
      await sql`SELECT id FROM conversations WHERE id = ${conversationId} FOR UPDATE`.execute(tx);
    },

    /** A14 – đổi tên nhóm */
    async rename(tx: Db, conversationId: number, name: string): Promise<void> {
      await tx.updateTable('conversations').set({ name }).where('id', '=', conversationId).execute();
    },

    /** id tin cuối hiện tại (NULL nếu nhóm chưa có tin) – dùng làm mốc đọc của người mới (TB-01 R7) */
    async lastMessageId(tx: Db, conversationId: number): Promise<number | null> {
      const row = await tx
        .selectFrom('conversations')
        .select('last_message_id')
        .where('id', '=', conversationId)
        .executeTakeFirst();
      return row?.last_message_id ?? null;
    },

    async setLastMessage(tx: Db, conversationId: number, messageId: number, at: string): Promise<void> {
      await tx
        .updateTable('conversations')
        .set({ last_message_id: messageId, last_message_at: at })
        .where('id', '=', conversationId)
        .execute();
    },

    /** A9 – danh sách theo tin mới nhất (PDF CH-06) */
    listForUser: (me: number) => summaries(me, { listOnly: true }),

    /** Tóm tắt một hội thoại mà `me` là thành viên; undefined nếu không phải thành viên. */
    async summaryFor(me: number, conversationId: number): Promise<ConversationSummary | undefined> {
      return (await summaries(me, { onlyId: conversationId }))[0];
    },
  };
}

export type ConversationsRepo = ReturnType<typeof conversationsRepo>;
