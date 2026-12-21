/**
 * Truy cập bảng conversation_members (ERD 3.4). Dùng để kiểm tra quyền thành viên (LLD 3.6.2)
 * và lấy danh sách người nhận TẠI THỜI ĐIỂM PHÁT sự kiện (LLD 3.6.1 "Phát sự kiện").
 */
import type { ConversationMember } from '@chat/shared';
import type { Db } from '../db';

export type Membership = { role: 'owner' | 'member'; type: 'direct' | 'group' };

export function membersRepo(db: Db) {
  return {
    /** Dòng thành viên của `userId` trong hội thoại, kèm loại hội thoại; undefined nếu không phải thành viên. */
    async find(conversationId: number, userId: number, tx: Db = db): Promise<Membership | undefined> {
      return tx
        .selectFrom('conversation_members as cm')
        .innerJoin('conversations as c', 'c.id', 'cm.conversation_id')
        .select(['cm.role as role', 'c.type as type'])
        .where('cm.conversation_id', '=', conversationId)
        .where('cm.user_id', '=', userId)
        .executeTakeFirst();
    },

    async insertMany(
      tx: Db,
      rows: { conversationId: number; userId: number; role: 'owner' | 'member' }[],
      now: string,
    ): Promise<void> {
      await tx
        .insertInto('conversation_members')
        .values(rows.map((r) => ({ conversation_id: r.conversationId, user_id: r.userId, role: r.role, joined_at: now })))
        .execute();
    },

    /**
     * Xóa một thành viên THƯỜNG (không bao giờ xóa trưởng nhóm). Mốc đã đọc bị xóa theo (ON DELETE CASCADE).
     * Trả số dòng đã xóa (0 = người đó không phải thành viên thường).
     */
    async deleteMember(tx: Db, conversationId: number, userId: number): Promise<number> {
      const res = await tx
        .deleteFrom('conversation_members')
        .where('conversation_id', '=', conversationId)
        .where('user_id', '=', userId)
        .where('role', '=', 'member')
        .executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    async userIds(conversationId: number): Promise<number[]> {
      const rows = await db
        .selectFrom('conversation_members')
        .select('user_id')
        .where('conversation_id', '=', conversationId)
        .execute();
      return rows.map((r) => r.user_id);
    },

    async list(conversationId: number): Promise<ConversationMember[]> {
      const rows = await db
        .selectFrom('conversation_members as cm')
        .innerJoin('users as u', 'u.id', 'cm.user_id')
        .select(['u.id', 'u.username', 'u.display_name', 'cm.role'])
        .where('cm.conversation_id', '=', conversationId)
        .orderBy('cm.joined_at')
        .orderBy('u.id')
        .execute();
      return rows.map((r) => ({
        user: { id: r.id, username: r.username, displayName: r.display_name },
        role: r.role,
      }));
    },
  };
}

export type MembersRepo = ReturnType<typeof membersRepo>;
