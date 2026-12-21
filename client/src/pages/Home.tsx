/**
 * SCR-03 / SC-03 – Màn hình chính (khung sau khi đăng nhập).
 * VS-1 có: thanh đầu trang, menu tài khoản (Hồ sơ, Đổi mật khẩu, Đăng xuất – TK-03, TK-04, TK-05),
 * ô "Tìm đồng nghiệp…" với kết quả SC-05 (TK-06).
 * VS-2 thêm: danh sách hội thoại (CH-06) kèm badge (TB-01), badge tổng cạnh tên ứng dụng,
 * bấm một người trong kết quả tìm để mở hội thoại 1-1 (CH-01).
 * VS-3 thêm: nút "Tạo nhóm" mở SC-06 (NH-01).
 * AD thêm: mục "Nhóm ẩn danh" và nút "Lời mời" (SC-10) dưới danh sách hội thoại.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  MESSAGES,
  isSearchQueryLongEnough,
  normalizeSearchQuery,
  type OpenDirectResponse,
  type SearchUsersResponse,
  type UserPublic,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Avatar } from '../components/Avatar';
import { AnonSection } from '../components/anon/AnonSection';
import { ConversationList } from '../components/ConversationList';
import { CreateGroupDialog } from '../components/CreateGroupDialog';
import { badgeText } from '../lib/format';
import { useAuth } from '../state/auth';
import { useChat } from '../state/chat';

export function HomeLayout() {
  const location = useLocation();
  const hasPanel = location.pathname !== '/';
  const { user } = useAuth();
  const chat = useChat();
  const [creatingGroup, setCreatingGroup] = useState(false);
  return (
    <div className={`app-shell${hasPanel ? ' has-panel' : ''}`}>
      <aside className="sidebar">
        <AppHeader />
        <UserSearch />
        <div className="sidebar-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setCreatingGroup(true)}>
            + Tạo nhóm
          </button>
        </div>
        {creatingGroup && <CreateGroupDialog onClose={() => setCreatingGroup(false)} />}
        <section className="conversation-list" aria-label="Danh sách hội thoại">
          <ConversationList
            items={chat.conversations}
            meId={user?.id ?? 0}
            loadError={chat.loadError}
            onRetry={chat.reload}
          />
        </section>
        <AnonSection />
      </aside>
      <main className="main-pane">
        <Outlet />
      </main>
    </div>
  );
}

/** Khung bên phải khi chưa chọn gì */
export function WelcomePane() {
  const { user } = useAuth();
  const { conversations } = useChat();
  return (
    <div className="welcome">
      <p>
        Xin chào, <strong>{user?.displayName}</strong>.
      </p>
      {conversations?.length === 0 && <p>{MESSAGES['I-CH06']}</p>}
    </div>
  );
}

/** Đầu khung của SC-04, SC-08, SC-09: trên điện thoại có nút "←" quay lại danh sách */
export function PanelHeader({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <header className="panel-header">
      <Link to="/" className="btn btn-ghost back-link" aria-label="Quay lại danh sách">
        ←
      </Link>
      {children}
      <h2 id={id}>{title}</h2>
    </header>
  );
}

function AppHeader() {
  const { user, logout } = useAuth();
  const { totalUnread } = useChat();
  const total = badgeText(totalUnread);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (!user) return null;
  return (
    <header className="app-header">
      <span className="app-name">
        Chat nội bộ
        {total && (
          <span className="badge" aria-label={`${total} tin chưa đọc`}>
            {total}
          </span>
        )}
      </span>
      <div className="account-menu" ref={menuRef}>
        <button
          type="button"
          className="btn btn-ghost account-button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((o) => !o)}
        >
          <Avatar id={user.id} name={user.displayName} size="sm" />
          <span className="account-name">{user.displayName}</span>
        </button>
        {open && (
          <ul className="menu" id={menuId} role="menu">
            <li role="none">
              <NavLink role="menuitem" to="/profile" onClick={() => setOpen(false)}>
                Hồ sơ
              </NavLink>
            </li>
            <li role="none">
              <NavLink role="menuitem" to="/password" onClick={() => setOpen(false)}>
                Đổi mật khẩu
              </NavLink>
            </li>
            <li role="none">
              <button type="button" role="menuitem" onClick={() => void logout()}>
                Đăng xuất
              </button>
            </li>
          </ul>
        )}
      </div>
    </header>
  );
}

type SearchState =
  | { kind: 'idle' }
  | { kind: 'short' }
  | { kind: 'loading' }
  | { kind: 'done'; items: UserPublic[] }
  | { kind: 'error' };

/** TK-06: gửi yêu cầu khi người dùng ngừng gõ 300 ms; dưới 2 ký tự thì không gửi gì (AC-FRS06-3). */
function UserSearch() {
  const [q, setQ] = useState('');
  const [state, setState] = useState<SearchState>({ kind: 'idle' });
  const [opening, setOpening] = useState<number | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { upsert } = useChat();

  /** CH-01: mở hội thoại cũ hoặc tạo mới (A8) rồi chuyển sang SC-04 */
  async function openChat(u: UserPublic) {
    setOpening(u.id);
    setOpenError(null);
    try {
      const r = await api<OpenDirectResponse>('POST', '/api/conversations/direct', { userId: u.id });
      upsert(r.conversation);
      setQ('');
      navigate(`/c/${r.conversation.id}`);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) setOpenError(errorMessage(e));
    } finally {
      setOpening(null);
    }
  }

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

  return (
    <div className="search">
      <label htmlFor="user-search" className="visually-hidden">
        Tìm đồng nghiệp
      </label>
      <input
        id="user-search"
        type="search"
        className="input"
        placeholder="Tìm đồng nghiệp…"
        autoComplete="off"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {state.kind !== 'idle' && (
        <div className="search-results" aria-live="polite">
          {state.kind === 'short' && <p className="hint">{MESSAGES['I-TK06-2']}</p>}
          {state.kind === 'loading' && <p className="hint">…</p>}
          {state.kind === 'error' && <p className="hint error-text">{MESSAGES['E-GEN-01']}</p>}
          {state.kind === 'done' && state.items.length === 0 && <p className="hint">{MESSAGES['I-TK06']}</p>}
          {openError && <p className="hint error-text">{openError}</p>}
          {state.kind === 'done' && state.items.length > 0 && (
            <ul aria-label="Kết quả tìm người dùng">
              {state.items.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    className="user-row user-row-button"
                    onClick={() => void openChat(u)}
                    disabled={opening !== null}
                    aria-busy={opening === u.id}
                  >
                    <Avatar id={u.id} name={u.displayName} />
                    <span className="user-row-text">
                      <span className="user-row-name">{u.displayName}</span>
                      <span className="user-row-sub">{u.username}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
