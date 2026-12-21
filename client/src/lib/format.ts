/**
 * Định dạng hiển thị dùng trong SC-03, SC-04, SC-13.
 */
import { MESSAGES, formatMessage } from '@chat/shared';

const VN_TZ = 'Asia/Ho_Chi_Minh';
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: VN_TZ }).format(d); // yyyy-mm-dd

/**
 * FRS UI-10: giờ Việt Nam. Hôm nay → "HH:mm"; hôm qua → "Hôm qua"; cũ hơn → "dd/MM/yyyy".
 * `withTimeForOld`: trong khung tin, tin cũ vẫn kèm giờ để đọc được thứ tự.
 */
export function formatTime(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const hm = new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  if (dayKey(d) === dayKey(now)) return hm;
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86_400_000))) return 'Hôm qua';
  const parts = new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(d)
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return `${parts.day}/${parts.month}/${parts.year}`;
}

/** TB-01 R5: badge bằng 0 thì ẩn (chuỗi rỗng); trên 99 thì "99+". */
export function badgeText(n: number): string {
  if (n <= 0) return '';
  return n > 99 ? '99+' : String(n);
}

/** Tiêu đề tab trình duyệt (UI/UX ST-05): "(N) Chat nội bộ" */
export function tabTitle(totalUnread: number): string {
  const b = badgeText(totalUnread);
  return b ? `(${b}) Chat nội bộ` : 'Chat nội bộ';
}

/** Số có dấu chấm ngăn cách hàng nghìn theo tiếng Việt: 5001 → "5.001" */
export const formatCount = (n: number): string => new Intl.NumberFormat('vi-VN').format(n);

/**
 * UUID v4 cho clientMessageId (LLD 3.9). crypto.randomUUID chỉ có trong "secure context"
 * (HTTPS hoặc localhost), nên có phương án dự phòng bằng getRandomValues.
 */
export function newClientMessageId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * AD-04 – thời gian còn lại của tin ẩn danh (R-AD-20; 10-ui-ux 3.16.6): từ 60 giây trở lên → "còn {n} phút"
 * với n làm tròn LÊN (I-AD04-01); dưới 60 giây → "còn dưới 1 phút" (I-AD04-02). `nowMs` đã bù lệch giờ máy chủ.
 */
export function anonRemainingLabel(expiresAt: string, nowMs: number): string {
  const ms = Date.parse(expiresAt) - nowMs;
  if (ms < 60_000) return MESSAGES['I-AD04-02'];
  return formatMessage('I-AD04-01', { n: Math.ceil(ms / 60_000) });
}
