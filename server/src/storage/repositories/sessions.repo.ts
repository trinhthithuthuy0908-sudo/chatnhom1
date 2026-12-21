/**
 * Truy cập bảng sessions. Chỉ lưu GIÁ TRỊ BĂM của chuỗi phiên (HLD ADR-02).
 */
import type { Db } from '../db';

export type SessionRecord = { id: string; userId: number; expiresAt: string };

export function sessionsRepo(db: Db) {
  return {
    async insert(s: { id: string; userId: number; tokenHash: string; createdAt: string; expiresAt: string }) {
      await db
        .insertInto('sessions')
        .values({
          id: s.id,
          user_id: s.userId,
          token_hash: s.tokenHash,
          created_at: s.createdAt,
          expires_at: s.expiresAt,
        })
        .execute();
    },

    /** Phiên hợp lệ = đúng băm, chưa bị hủy, chưa hết hạn (LLD 3.6.1). */
    async findValid(tokenHash: string, now: string): Promise<SessionRecord | undefined> {
      const row = await db
        .selectFrom('sessions')
        .select(['id', 'user_id', 'expires_at'])
        .where('token_hash', '=', tokenHash)
        .where('revoked_at', 'is', null)
        .where('expires_at', '>', now)
        .executeTakeFirst();
      return row ? { id: row.id, userId: row.user_id, expiresAt: row.expires_at } : undefined;
    },

    async revoke(id: string, now: string): Promise<void> {
      await db
        .updateTable('sessions')
        .set({ revoked_at: now })
        .where('id', '=', id)
        .where('revoked_at', 'is', null)
        .execute();
    },
  };
}

export type SessionsRepo = ReturnType<typeof sessionsRepo>;
