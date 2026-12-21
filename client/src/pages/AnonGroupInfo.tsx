/**
 * SCR-14 / SC-14 – Thông tin nhóm ẩn danh (FRS-AD-02, FRS-AD-05, FRS-AD-06; 10-ui-ux 3.16).
 * - Mọi thành viên: tên nhóm, "Thành viên ({n}/50)", danh sách biệt danh xếp theo tên quả (R-AD-14a), dòng của
 *   mình có "(Bạn)", KHÔNG có nhãn "Trưởng nhóm" hay tên thật (R-AD-13, X-AD-03); nút "Mời thành viên" (SC-15),
 *   "Rời nhóm".
 * - Chỉ trưởng nhóm: "Yêu cầu chờ duyệt (n)" (SC-16), "Xóa thành viên" (C-AD-03), "Xóa toàn bộ hội thoại" (C-AD-02),
 *   "Chuyển quyền trưởng nhóm" (C-AD-06, khi còn ít nhất 1 người khác), "Giải tán nhóm" (đỏ, C-AD-07).
 * - "Rời nhóm": thành viên thường → C-AD-04; trưởng nhóm → SC-17 (chuyển quyền rồi rời, hoặc giải tán – R-AD-29, R-AD-30).
 * Mọi thao tác xóa, rời, giải tán, chuyển quyền đều có hộp xác nhận. Giao diện chỉ ẩn nút; quyền thật kiểm tra ở
 * máy chủ (GR-AD-03): 403 hoặc E-AD06-02 → tải lại thông tin nhóm để nút và danh sách đúng với máy chủ.
 */
import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatMessage, messageText, type AnonAlias, type AnonTransferResponse } from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { AliasAvatar } from '../components/anon/AliasAvatar';
import { AliasPickDialog } from '../components/anon/AliasPickDialog';
import { InviteMemberDialog } from '../components/anon/InviteMemberDialog';
import { OwnerLeaveDialog } from '../components/anon/OwnerLeaveDialog';
import { PendingInvitesDialog } from '../components/anon/PendingInvitesDialog';
import { ConfirmDialog } from '../components/Dialog';
import { Banner } from '../components/Field';
import { useAnon } from '../state/anon';
import { PanelHeader } from './Home';
import { useAnonGroup } from './useAnonGroup';

type Open = 'invite' | 'pending' | 'remove' | 'clear' | 'transfer' | 'leave' | 'dissolve' | null;

export function AnonGroupInfoPage() {
  const groupId = Number(useParams().id);
  const navigate = useNavigate();
  const { reloadGroups, removeGroup } = useAnon();
  const { detail, setDetail, error, notFound, reload } = useAnonGroup(groupId);
  const [open, setOpen] = useState<Open>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const base = `/api/anon-groups/${groupId}`;

  const onPendingCount = useCallback(
    (n: number) => setDetail((d) => (d && d.myRole === 'owner' ? { ...d, pendingCount: n } : d)),
    [setDetail],
  );

  /** Chạy một lệnh gọi máy chủ; trả câu lỗi (null nếu thành công). Lỗi quyền/biệt danh → tải lại B3. */
  async function run(call: () => Promise<unknown>): Promise<string | null> {
    try {
      await call();
      return null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null; // auth.tsx xử lý (UI-07)
      if (e instanceof ApiError && (e.status === 403 || e.status === 404 || e.code === 'ANON_TRANSFER_TARGET_INVALID')) {
        reload(); // vai trò hoặc danh sách thành viên đã đổi; không còn là thành viên → useAnonGroup về SC-03
      }
      return errorMessage(e);
    }
  }

  /** Thao tác trong hộp xác nhận hai nút: lỗi hiện trên đầu trang, đóng hộp */
  async function confirm(call: () => Promise<unknown>, after: () => void) {
    setPending(true);
    setBanner(null);
    const err = await run(call);
    setPending(false);
    setOpen(null);
    if (err) setBanner(err);
    else after();
  }

  const leaveGroup = () => {
    removeGroup(groupId);
    navigate('/', { replace: true });
  };

  if (!detail) {
    return (
      <section className="panel">
        <PanelHeader id="anon-info-title" title="Thông tin nhóm" />
        <div className="panel-body">{error && <Banner>{error}</Banner>}</div>
      </section>
    );
  }

  const isOwner = detail.myRole === 'owner';
  const pendingCount = detail.pendingCount ?? 0;
  const others = detail.aliases.filter((a) => a.code !== detail.myAlias.code);
  const groupName = detail.group.name;

  return (
    <section className="panel" aria-labelledby="anon-info-title">
      <PanelHeader id="anon-info-title" title="Thông tin nhóm" />
      <div className="panel-body">
        {banner && <Banner>{banner}</Banner>}
        <p>
          <Link to={`/a/${groupId}`}>← Quay lại nhóm</Link>
        </p>
        <h3 className="group-name">{groupName}</h3>

        <h3>
          Thành viên ({detail.group.memberCount}/{detail.group.maxMembers})
        </h3>
        <ul className="member-list" aria-label="Danh sách biệt danh">
          {detail.aliases.map((a) => (
            <li key={a.code} className="user-row">
              <AliasAvatar alias={a} />
              <span className="user-row-text">
                <span className="user-row-name">
                  {a.name}
                  {a.code === detail.myAlias.code && ' (Bạn)'}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="anon-actions">
          <button type="button" className="btn btn-primary" onClick={() => setOpen('invite')}>
            Mời thành viên
          </button>
          {isOwner && (
            <button type="button" className="btn btn-ghost" onClick={() => setOpen('pending')}>
              {pendingCount > 0 ? `Yêu cầu chờ duyệt (${pendingCount})` : 'Yêu cầu chờ duyệt'}
            </button>
          )}
          {isOwner && others.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setOpen('remove')}>
              Xóa thành viên
            </button>
          )}
          {isOwner && (
            <button type="button" className="btn btn-ghost" onClick={() => setOpen('clear')}>
              Xóa toàn bộ hội thoại
            </button>
          )}
          {isOwner && others.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setOpen('transfer')}>
              Chuyển quyền trưởng nhóm
            </button>
          )}
          {isOwner && (
            <button type="button" className="btn btn-danger" onClick={() => setOpen('dissolve')}>
              Giải tán nhóm
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => setOpen('leave')}>
            Rời nhóm
          </button>
        </div>
      </div>

      {open === 'invite' && (
        <InviteMemberDialog groupId={groupId} onClose={() => setOpen(null)} onNotFound={notFound} />
      )}
      {open === 'pending' && (
        <PendingInvitesDialog groupId={groupId} onClose={() => setOpen(null)} onPendingCount={onPendingCount} />
      )}

      {/* AD-05: xóa thành viên – chọn biệt danh → C-AD-03 (R-AD-26) */}
      {open === 'remove' && (
        <AliasPickDialog
          title="Xóa thành viên"
          aliases={others}
          actionLabel="Xóa"
          danger
          confirmText={(label) => formatMessage('C-AD-03', { 'biệt danh': label })}
          onClose={() => setOpen(null)}
          onSubmit={async (a: AnonAlias) => {
            const err = await run(() => api('DELETE', `${base}/members/${encodeURIComponent(a.code)}`));
            if (!err) {
              // Danh sách cũng được cập nhật qua anon:member_changed; cập nhật ngay để không phải chờ
              setDetail((d) =>
                d
                  ? {
                      ...d,
                      aliases: d.aliases.filter((x) => x.code !== a.code),
                      group: { ...d.group, memberCount: Math.max(1, d.group.memberCount - 1) },
                    }
                  : d,
              );
              setOpen(null);
            }
            return err;
          }}
        />
      )}

      {/* AD-05: xóa toàn bộ hội thoại – C-AD-02 (R-AD-25) */}
      {open === 'clear' && (
        <ConfirmDialog
          title={messageText('C-AD-02')}
          confirmLabel="Xóa toàn bộ"
          pending={pending}
          onCancel={() => setOpen(null)}
          onConfirm={() => void confirm(() => api('DELETE', `${base}/messages`), () => navigate(`/a/${groupId}`))}
        />
      )}

      {/* AD-06: chuyển quyền mà không rời – chọn biệt danh → C-AD-06 (R-AD-31) */}
      {open === 'transfer' && (
        <AliasPickDialog
          title="Chuyển quyền trưởng nhóm"
          aliases={others}
          actionLabel="Chuyển quyền"
          confirmText={(label) => formatMessage('C-AD-06', { 'biệt danh': label })}
          onClose={() => setOpen(null)}
          onSubmit={async (a: AnonAlias) => {
            const err = await run(() =>
              api<AnonTransferResponse>('POST', `${base}/transfer-owner`, { alias: a.code, leave: false }),
            );
            if (!err) {
              setDetail((d) => (d ? { ...d, myRole: 'member', pendingCount: undefined } : d));
              reload();
              reloadGroups();
              setOpen(null);
            }
            return err;
          }}
        />
      )}

      {/* AD-06: rời nhóm – thành viên thường C-AD-04 (R-AD-28); trưởng nhóm SC-17 (R-AD-29, R-AD-30) */}
      {open === 'leave' && !isOwner && (
        <ConfirmDialog
          title={formatMessage('C-AD-04', { 'tên nhóm': groupName })}
          confirmLabel="Rời nhóm"
          pending={pending}
          onCancel={() => setOpen(null)}
          onConfirm={() => void confirm(() => api('POST', `${base}/leave`), leaveGroup)}
        />
      )}
      {open === 'leave' && isOwner && (
        <OwnerLeaveDialog
          groupName={groupName}
          others={others}
          onClose={() => setOpen(null)}
          onTransfer={async (a) => {
            const err = await run(() =>
              api<AnonTransferResponse>('POST', `${base}/transfer-owner`, { alias: a.code, leave: true }),
            );
            if (!err) leaveGroup();
            return err;
          }}
          onDissolve={async () => {
            const err = await run(() => api('DELETE', base));
            if (!err) leaveGroup();
            return err;
          }}
        />
      )}

      {open === 'dissolve' && (
        <ConfirmDialog
          title={formatMessage('C-AD-07', { 'tên nhóm': groupName })}
          confirmLabel="Giải tán nhóm"
          pending={pending}
          onCancel={() => setOpen(null)}
          onConfirm={() => void confirm(() => api('DELETE', base), leaveGroup)}
        />
      )}
    </section>
  );
}
