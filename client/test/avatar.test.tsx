/** Avatar chữ cái đầu (FRS UI-11; UI/UX V-06; AC-06.1). */
import { describe, expect, it } from 'vitest';
import { initialOf } from '../src/components/Avatar';

describe('initialOf', () => {
  it.each([
    ['Nguyễn Văn An', 'N'],
    ['đức', 'Đ'],
    ['ánh', 'Á'],
    ['ánh', 'Á'], // dấu tổ hợp: chuẩn hóa NFC trước khi lấy ký tự đầu
    ['  ân ', 'Â'],
    ['', '?'],
  ])('"%s" → "%s"', (name, expected) => {
    expect(initialOf(name)).toBe(expected);
  });
});
