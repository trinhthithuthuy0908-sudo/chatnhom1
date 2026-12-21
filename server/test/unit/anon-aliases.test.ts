/**
 * T-AD-20 (LLD 3.14.9.2): chọn biệt danh – ngẫu nhiên trong quả chưa dùng (R-AD-11); hết danh sách thì
 * dùng biệt danh có số nhỏ nhất chưa dùng (R-AD-11a). Danh sách quả rút gọn và hàm ngẫu nhiên cố định.
 */
import { describe, expect, it } from 'vitest';
import { FRUIT_ALIASES, aliasFromCode } from '@chat/shared';
import { pickAlias } from '../../src/modules/anon/aliases';

const TWO = [
  { code: 'xoai', name: 'Xoài', emoji: '🥭' },
  { code: 'sau-rieng', name: 'Sầu riêng', emoji: null },
];
const first = () => 0;
const last = () => 0.999999;

describe('pickAlias', () => {
  it('chỉ chọn trong các quả chưa từng dùng; random quyết định quả nào', () => {
    expect(pickAlias([], TWO, first)).toBe('xoai');
    expect(pickAlias([], TWO, last)).toBe('sau-rieng');
    expect(pickAlias(['xoai'], TWO, first)).toBe('sau-rieng');
  });

  it('danh sách rút gọn 2 quả, 3 người vào: người thứ 3 nhận "<tên> 2", mã "<mã>-2", emoji của quả gốc', () => {
    const used: string[] = [];
    for (let i = 0; i < 3; i++) used.push(pickAlias(used, TWO, first));
    expect(used).toEqual(['xoai', 'sau-rieng', 'xoai-2']);
    expect(aliasFromCode(used[2]!, TWO)).toEqual({ code: 'xoai-2', name: 'Xoài 2', emoji: '🥭' });
  });

  it('chọn trong các biệt danh có số NHỎ NHẤT chưa dùng: hết "-2" mới sang "-3"', () => {
    expect(pickAlias(['xoai', 'sau-rieng', 'xoai-2'], TWO, first)).toBe('sau-rieng-2');
    expect(pickAlias(['xoai', 'sau-rieng', 'xoai-2', 'sau-rieng-2'], TWO, last)).toBe('sau-rieng-3');
  });

  it('danh sách đầy đủ: nhóm 63 người có 63 biệt danh khác nhau; người thứ 64 nhận biệt danh có số', () => {
    const used: string[] = [];
    for (let i = 0; i < FRUIT_ALIASES.length; i++) used.push(pickAlias(used));
    expect(new Set(used).size).toBe(FRUIT_ALIASES.length);
    expect(pickAlias(used)).toMatch(/-2$/);
  });
});
