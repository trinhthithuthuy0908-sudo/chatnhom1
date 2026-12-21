/**
 * Truy cập bảng users. Đổi snake_case (CSDL) ↔ camelCase (ứng dụng) chỉ ở đây (LLD C-02).
 * Không hàm nào trả password_hash ra ngoài, trừ findCredentials dùng cho module auth.
 */
import { sql } from 'kysely';
import type { UserPublic } from '@chat/shared';
import { escapeLike } from '@chat/shared';
import type { Db } from '../db';

const publicCols = ['id', 'username', 'display_name'] as const;
const toPublic = (r: { id: number; username: string; display_name: string }): UserPublic => ({
  id: r.id,
  username: r.username,
  displayName: r.display_name,
});

export function usersRepo(db: Db) {
  return {
    async insert(u: {
      username: string;
      passwordHash: string;
      displayName: string;
      displayNameSearch: string;
      now: string;
    }): Promise<UserPublic> {
      const row = await db
        .insertInto('users')
        .values({
          username: u.username,
          password_hash: u.passwordHash,
          display_name: u.displayName,
          display_name_search: u.displayNameSearch,
          created_at: u.now,
          updated_at: u.now,
        })
        .returning(publicCols)
        .executeTakeFirstOrThrow();
      return toPublic(row);
    },

    async findCredentials(username: string) {
      const row = await db
        .selectFrom('users')
        .select([...publicCols, 'password_hash'])
        .where('username', '=', username)
        .executeTakeFirst();
      return row ? { user: toPublic(row), passwordHash: row.password_hash } : undefined;
    },

    async findPasswordHashById(id: number): Promise<string | undefined> {
      const row = await db.selectFrom('users').select('password_hash').where('id', '=', id).executeTakeFirst();
      return row?.password_hash;
    },

    async findById(id: number): Promise<UserPublic | undefined> {
      const row = await db.selectFrom('users').select(publicCols).where('id', '=', id).executeTakeFirst();
      return row ? toPublic(row) : undefined;
    },

    async updateDisplayName(id: number, displayName: string, displayNameSearch: string, now: string) {
      const row = await db
        .updateTable('users')
        .set({ display_name: displayName, display_name_search: displayNameSearch, updated_at: now })
        .where('id', '=', id)
        .returning(publicCols)
        .executeTakeFirstOrThrow();
      return toPublic(row);
    },

    async updatePasswordHash(id: number, passwordHash: string, now: string): Promise<void> {
      await db
        .updateTable('users')
        .set({ password_hash: passwordHash, updated_at: now })
        .where('id', '=', id)
        .executeTakeFirstOrThrow();
    },

    /**
     * Tìm "chứa chuỗi" theo username HOẶC display_name_search (đều là chữ thường do ứng dụng tính,
     * vì lower()/LIKE của SQLite không xử lý chữ có dấu – HLD 3.7.3). Không trả chính người tìm.
     */
    async search(searchKey: string, excludeUserId: number, limit: number): Promise<UserPublic[]> {
      const pattern = `%${escapeLike(searchKey)}%`;
      const rows = await db
        .selectFrom('users')
        .select(publicCols)
        .where((eb) =>
          eb.or([
            sql<boolean>`username LIKE ${pattern} ESCAPE '\\'`,
            sql<boolean>`display_name_search LIKE ${pattern} ESCAPE '\\'`,
          ]),
        )
        .where('id', '<>', excludeUserId)
        .orderBy('display_name_search')
        .orderBy('id')
        .limit(limit)
        .execute();
      return rows.map(toPublic);
    },
  };
}

export type UsersRepo = ReturnType<typeof usersRepo>;
