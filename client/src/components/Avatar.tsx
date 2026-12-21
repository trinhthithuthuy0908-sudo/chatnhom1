/**
 * Avatar chữ cái đầu (PDF TK-05; FRS UI-11; UI/UX V-06): lấy ký tự đầu SAU khi chuẩn hóa NFC,
 * viết hoa theo tiếng Việt ("đức" → "Đ"). Màu nền theo id chia lấy dư cho 5.
 */
const COLORS = ['var(--avatar-1)', 'var(--avatar-2)', 'var(--avatar-3)', 'var(--avatar-4)', 'var(--avatar-5)'];

export function initialOf(name: string): string {
  const first = [...name.normalize('NFC').trim()][0];
  return first ? first.toLocaleUpperCase('vi') : '?';
}

export function Avatar({ id, name, size = 'md' }: { id: number; name: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ background: COLORS[Math.abs(id) % COLORS.length] }}
      aria-hidden="true"
    >
      {initialOf(name)}
    </span>
  );
}
