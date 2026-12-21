/**
 * Ảnh đại diện của biệt danh (UI/UX 3.16.6): emoji của quả trong ô 32 × 32; quả không có emoji thì chữ cái đầu
 * trên nền màu cố định theo mã quả (R-AD-11). KHÔNG dùng avatar theo tên thật (X-AD-03).
 */
import { aliasColorIndex, type AnonAlias } from '@chat/shared';
import { initialOf } from '../Avatar';

const COLORS = ['var(--avatar-1)', 'var(--avatar-2)', 'var(--avatar-3)', 'var(--avatar-4)', 'var(--avatar-5)'];

export function AliasAvatar({ alias }: { alias: AnonAlias }) {
  if (alias.emoji) {
    return (
      <span className="alias-avatar alias-emoji" aria-hidden="true">
        {alias.emoji}
      </span>
    );
  }
  return (
    <span
      className="alias-avatar avatar"
      style={{ background: COLORS[aliasColorIndex(alias.code, COLORS.length)] }}
      aria-hidden="true"
    >
      {initialOf(alias.name)}
    </span>
  );
}
