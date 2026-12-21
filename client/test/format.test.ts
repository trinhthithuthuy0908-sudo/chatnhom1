/** Định dạng hiển thị: UI-10 (giờ Việt Nam), TB-01 R5 ("99+"), tiêu đề tab ST-05, UUID v4 cho clientMessageId. */
import { describe, expect, it } from 'vitest';
import { badgeText, formatCount, formatTime, newClientMessageId, tabTitle } from '../src/lib/format';

describe('formatTime (FRS UI-10, giờ Việt Nam UTC+7)', () => {
  const now = new Date('2026-11-14T03:00:00.000Z'); // 10:00 ngày 14/11 giờ VN
  it('hôm nay → HH:mm theo giờ VN', () => {
    expect(formatTime('2026-11-14T02:05:00.000Z', now)).toBe('09:05');
  });
  it('17:30 UTC ngày 13 là 00:30 ngày 14 giờ VN → vẫn là "hôm nay"', () => {
    expect(formatTime('2026-11-13T17:30:00.000Z', now)).toBe('00:30');
  });
  it('hôm qua → "Hôm qua"; cũ hơn → dd/MM/yyyy', () => {
    expect(formatTime('2026-11-13T10:00:00.000Z', now)).toBe('Hôm qua');
    expect(formatTime('2026-11-02T10:00:00.000Z', now)).toBe('02/11/2026');
  });
});

describe('badge và tiêu đề tab (TB-01 R5; ST-05)', () => {
  it('0 → ẩn; 1..99 giữ nguyên; > 99 → "99+"', () => {
    expect(badgeText(0)).toBe('');
    expect(badgeText(7)).toBe('7');
    expect(badgeText(99)).toBe('99');
    expect(badgeText(100)).toBe('99+');
  });
  it('tiêu đề "(N) Chat nội bộ"', () => {
    expect(tabTitle(0)).toBe('Chat nội bộ');
    expect(tabTitle(3)).toBe('(3) Chat nội bộ');
    expect(tabTitle(250)).toBe('(99+) Chat nội bộ');
  });
  it('bộ đếm ký tự dùng dấu chấm ngăn hàng nghìn: 5.001/5.000', () => {
    expect(`${formatCount(5001)}/${formatCount(5000)}`).toBe('5.001/5.000');
  });
});

describe('newClientMessageId (LLD 3.9)', () => {
  const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  it('là UUID v4, mỗi lần khác nhau', () => {
    const a = newClientMessageId();
    expect(a).toMatch(UUID4);
    expect(newClientMessageId()).not.toBe(a);
  });
  it('vẫn sinh UUID v4 khi trình duyệt không có crypto.randomUUID (trang http qua IP LAN)', () => {
    const original = crypto.randomUUID;
    // @ts-expect-error giả lập môi trường không có randomUUID
    crypto.randomUUID = undefined;
    try {
      expect(newClientMessageId()).toMatch(UUID4);
    } finally {
      crypto.randomUUID = original;
    }
  });
});
