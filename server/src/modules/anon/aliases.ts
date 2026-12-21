/**
 * Chọn biệt danh hoa quả (LLD 3.14.9.2; R-AD-11, R-AD-11a, R-AD-12).
 * Hàm thuần: nhận danh sách đã dùng, danh sách quả và hàm ngẫu nhiên làm tham số để test được
 * trường hợp hết danh sách (T-AD-20).
 */
import { FRUIT_ALIASES, numberedAliasCode, type Fruit } from '@chat/shared';

export function pickAlias(
  used: Iterable<string>,
  fruits: readonly Fruit[] = FRUIT_ALIASES,
  random: () => number = Math.random,
): string {
  if (fruits.length === 0) throw new Error('Danh sách quả rỗng');
  const taken = new Set(used);
  const choose = (codes: string[]) => codes[Math.min(codes.length - 1, Math.floor(random() * codes.length))]!;

  // R-AD-11: ngẫu nhiên trong các quả CHƯA TỪNG dùng trong nhóm
  const free = fruits.map((f) => f.code).filter((c) => !taken.has(c));
  if (free.length > 0) return choose(free);

  // R-AD-11a: hết danh sách → ngẫu nhiên trong các biệt danh có số NHỎ NHẤT chưa dùng ("Xoài 2", rồi "Xoài 3"…)
  for (let n = 2; ; n++) {
    const numbered = fruits.map((f) => numberedAliasCode(f.code, n)).filter((c) => !taken.has(c));
    if (numbered.length > 0) return choose(numbered);
  }
}
