/**
 * Khung tìm và chọn người (SC-05 dùng lại trong SC-06, SC-07 – FRS 3.6 "Danh sách kết quả"):
 * từ khóa ≥ 2 ký tự, chờ 300 ms sau khi ngừng gõ.
 * - `excludeIds`: ẩn khỏi kết quả (SC-06: người đã chọn).
 * - `memberIds` + `actionLabel` (SC-07, FRS-13 bản 0.3 / OQ-70): người đã là thành viên VẪN hiện, ghi
 *   "Đã là thành viên" và không bấm được; các dòng khác có chữ hành động (ví dụ "Thêm") ở cuối.
 */
import { useEffect, useId, useState } from 'react';
import {
  MESSAGES,
  isSearchQueryLongEnough,
  normalizeSearchQuery,
  type SearchUsersResponse,
  type UserPublic,
} from '@chat/shared';
import { api, ApiError } from '../api/http';
import { Avatar } from './Avatar';

type State = { kind: 'idle' | 'short' | 'loading' | 'error' } | { kind: 'done'; items: UserPublic[] };

/** Ghi chú cho người đã thuộc nhóm (FRS SCR-07 bản 0.3) */
export const MEMBER_NOTE = 'Đã là thành viên';

export function UserPicker({
  label,
  excludeIds = [],
  memberIds = [],
  actionLabel,
  disabled = false,
  onPick,
}: {
  label: string;
  excludeIds?: number[];
  memberIds?: number[];
  actionLabel?: string;
  disabled?: boolean;
  onPick: (u: UserPublic) => void;
}) {
  const id = useId();
  const [q, setQ] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });

  useEffect(() => {
    const key = normalizeSearchQuery(q);
    if (!key) return setState({ kind: 'idle' });
    if (!isSearchQueryLongEnough(key)) return setState({ kind: 'short' });
    setState({ kind: 'loading' });
    let cancelled = false;
    const timer = setTimeout(() => {
      api<SearchUsersResponse>('GET', `/api/users?q=${encodeURIComponent(q)}`)
        .then((r) => !cancelled && setState({ kind: 'done', items: r.items }))
        .catch((e) => {
          if (cancelled || (e instanceof ApiError && e.status === 401)) return;
          setState({ kind: 'error' });
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  const items = state.kind === 'done' ? state.items.filter((u) => !excludeIds.includes(u.id)) : [];
  return (
    <div className="picker">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        className="input"
        placeholder="Tìm đồng nghiệp…"
        autoComplete="off"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="picker-results" aria-live="polite">
        {state.kind === 'short' && <p className="hint">{MESSAGES['I-TK06-2']}</p>}
        {state.kind === 'loading' && <p className="hint">…</p>}
        {state.kind === 'error' && <p className="hint error-text">{MESSAGES['E-GEN-01']}</p>}
        {state.kind === 'done' && items.length === 0 && <p className="hint">{MESSAGES['I-TK06']}</p>}
        {items.length > 0 && (
          <ul aria-label="Kết quả tìm người dùng">
            {items.map((u) => {
              const isMember = memberIds.includes(u.id);
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    className="user-row user-row-button"
                    disabled={isMember || disabled}
                    aria-label={
                      isMember
                        ? `${u.displayName} (${u.username}) – ${MEMBER_NOTE}`
                        : actionLabel
                          ? `${actionLabel} ${u.displayName} (${u.username}) vào nhóm`
                          : undefined
                    }
                    onClick={() => onPick(u)}
                  >
                    <Avatar id={u.id} name={u.displayName} />
                    <span className="user-row-text">
                      <span className="user-row-name">{u.displayName}</span>
                      <span className="user-row-sub">{isMember ? MEMBER_NOTE : u.username}</span>
                    </span>
                    {!isMember && actionLabel && (
                      <span className="user-row-action" aria-hidden="true">
                        {actionLabel}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
