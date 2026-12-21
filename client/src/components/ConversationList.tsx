/**
 * SC-03 – danh sách hội thoại (CH-06, TB-01; FRS-10, FRS-15): avatar, tên, trích tin cuối
 * (tiền tố "Bạn: " nếu là tin của mình – F-11), thời gian (UI-10), badge chưa đọc ("99+" khi > 99).
 */
import { NavLink } from 'react-router-dom';
import { MESSAGES, type ConversationSummary } from '@chat/shared';
import { badgeText, formatTime } from '../lib/format';
import { Avatar } from './Avatar';

export function conversationTitle(c: ConversationSummary): string {
  return c.type === 'direct' ? (c.peer?.displayName ?? '') : (c.name ?? '');
}

export function ConversationList({
  items,
  meId,
  loadError,
  onRetry,
}: {
  items: ConversationSummary[] | null;
  meId: number;
  loadError: boolean;
  onRetry: () => void;
}) {
  if (loadError && !items) {
    return (
      <p className="empty-state">
        {MESSAGES['E-GEN-01']}{' '}
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          Thử lại
        </button>
      </p>
    );
  }
  if (!items) return <p className="empty-state" aria-busy="true" />;
  if (items.length === 0) return <p className="empty-state">{MESSAGES['I-CH06']}</p>;
  return (
    <ul className="conv-list">
      {items.map((c) => {
        const title = conversationTitle(c);
        const badge = badgeText(c.unread);
        const lm = c.lastMessage;
        const preview = lm ? (lm.sender?.id === meId ? `Bạn: ${lm.preview}` : lm.preview) : '';
        return (
          <li key={c.id}>
            <NavLink
              to={`/c/${c.id}`}
              className={({ isActive }) => `conv-row${isActive ? ' active' : ''}${badge ? ' has-unread' : ''}`}
              aria-label={badge ? `${title}, ${badge} tin chưa đọc` : title}
            >
              <Avatar id={c.peer?.id ?? c.id} name={title} />
              <span className="conv-text">
                <span className="conv-top">
                  <span className="conv-name">{title}</span>
                  {c.lastMessageAt && <span className="conv-time">{formatTime(c.lastMessageAt)}</span>}
                </span>
                <span className="conv-bottom">
                  <span className="conv-preview">{preview}</span>
                  {badge && (
                    <span className="badge" aria-hidden="true">
                      {badge}
                    </span>
                  )}
                </span>
              </span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}
