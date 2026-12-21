/**
 * Module users (HLD 3.6.1): hồ sơ, tên hiển thị, tìm người dùng. Mã yêu cầu: TK-05, TK-06.
 */
import {
  SEARCH_LIMIT,
  isSearchQueryLongEnough,
  normalizeSearchQuery,
  toSearchKey,
  updateProfileSchema,
  type UserPublic,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';

export function createUsersService(ctx: AppContext) {
  const { users } = ctx.repos;

  return {
    /** A4 – hồ sơ của chính mình. */
    async getProfile(userId: number): Promise<UserPublic> {
      const user = await users.findById(userId);
      if (!user) throw new AppError('SESSION_INVALID');
      return user;
    },

    /** A5 – TK-05: cập nhật đồng thời display_name và display_name_search. */
    async updateDisplayName(userId: number, input: unknown): Promise<UserPublic> {
      const parsed = updateProfileSchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const { displayName } = parsed.data;
      return users.updateDisplayName(userId, displayName, toSearchKey(displayName), ctx.clock().toISOString());
    },

    /** A7 – TK-06: chứa chuỗi, không phân biệt hoa thường, có phân biệt dấu, tối đa 20, không gồm chính mình. */
    async search(userId: number, q: unknown): Promise<UserPublic[]> {
      const key = normalizeSearchQuery(typeof q === 'string' ? q : '');
      if (!isSearchQueryLongEnough(key)) throw new AppError('SEARCH_TOO_SHORT');
      return users.search(key, userId, SEARCH_LIMIT);
    },
  };
}

export type UsersService = ReturnType<typeof createUsersService>;
