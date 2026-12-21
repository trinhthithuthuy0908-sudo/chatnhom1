/**
 * Lớp (b) của R-AD-19 (HLD ADR-06; LLD 3.14.9.8): bộ hẹn giờ 30 giây xóa MỌI tin ẩn danh đã hết hạn rồi báo
 * thành viên hiện tại của từng nhóm bằng `anon:messages_expired`.
 * - `purgeExpired(ctx)`: gọi được trực tiếp trong test với đồng hồ giả.
 * - `startAnonPurgeTimer(ctx)`: CHỈ gọi trong server/src/index.ts (tiến trình thường: chạy local, chạy một cổng).
 *   KHÔNG gọi trong server.ts, vercel.ts hay test – trên Vercel không có bộ hẹn giờ (FRS RR-AD-06).
 * Nhật ký chỉ ghi số lượng, không ghi nhóm, nội dung, biệt danh (R-AD-15).
 */
import { ANON_PURGE_INTERVAL_MS, type AnonMessagesExpiredPayload } from '@chat/shared';
import type { AppContext } from '../../context';

/** Xóa mọi tin hết hạn (ERD QA4), phát `anon:messages_expired` theo từng nhóm; trả số tin đã xóa */
export async function purgeExpired(ctx: AppContext): Promise<number> {
  const rows = await ctx.repos.anon.purgeExpiredAll(ctx.clock().toISOString());
  const byGroup = new Map<number, number[]>();
  for (const r of rows) byGroup.set(r.groupId, [...(byGroup.get(r.groupId) ?? []), r.id]);
  for (const [groupId, ids] of byGroup) {
    const payload: AnonMessagesExpiredPayload = { groupId, messageIds: ids.sort((a, b) => a - b) };
    // Người nhận lấy tại thời điểm phát (LLD 3.14.5); người ngoài không nhận gì (AP-AD-07)
    for (const userId of await ctx.repos.anon.memberUserIds(groupId)) {
      ctx.realtime.emitToUser(userId, 'anon:messages_expired', payload);
    }
  }
  if (rows.length) ctx.log.debug('anon_purge', { deleted: rows.length });
  return rows.length;
}

/** Bật bộ hẹn giờ; trả hàm dừng (gọi trong shutdown). Lần chạy trước chưa xong thì bỏ qua lượt này. */
export function startAnonPurgeTimer(ctx: AppContext, intervalMs: number = ANON_PURGE_INTERVAL_MS): () => void {
  let running = false;
  const timer = setInterval(() => {
    if (running) return;
    running = true;
    purgeExpired(ctx)
      .catch((err: unknown) => ctx.log.error('anon_purge_failed', { error: err instanceof Error ? err.name : 'unknown' }))
      .finally(() => {
        running = false;
      });
  }, intervalMs);
  timer.unref(); // không giữ tiến trình sống chỉ vì bộ hẹn giờ
  return () => clearInterval(timer);
}
