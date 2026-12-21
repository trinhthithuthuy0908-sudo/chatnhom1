/**
 * SCR-16 / SC-16 – Yêu cầu chờ duyệt (chỉ trưởng nhóm – FRS-AD-02): mỗi dòng có avatar chữ cái và TÊN HIỂN THỊ
 * THẬT của người được mời (R-AD-08), trạng thái, hạn còn lại; KHÔNG có người đề xuất (R-AD-08a).
 * "Chờ bạn duyệt": "Duyệt", "Từ chối". "Chờ người được mời đồng ý": "Hủy lời mời".
 */
import { useCallback, useEffect, useState } from 'react';
import { MESSAGES, type AnonInviteForOwner, type AnonInviteResponse, type ListAnonGroupInvitesResponse } from '@chat/shared';
import { api, ApiError, errorMessage } from '../../api/http';
import { Avatar } from '../Avatar';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';

const STATUS_LABEL: Record<AnonInviteForOwner['status'], string> = {
  pending_owner: 'Chờ bạn duyệt',
  pending_invitee: 'Chờ người được mời đồng ý',
};

/** "Hết hạn sau {n} ngày" (UI/UX 3.16.7), làm tròn lên */
export function expiresInDays(expiresAt: string, now = Date.now()): number {
  return Math.max(1, Math.ceil((new Date(expiresAt).getTime() - now) / (24 * 3600 * 1000)));
}

export function PendingInvitesDialog({
  groupId,
  onClose,
  onPendingCount,
}: {
  groupId: number;
  onClose: () => void;
  /** Báo số yêu cầu "Chờ bạn duyệt" sau mỗi thay đổi, để nút trên SCR-14 cập nhật */
  onPendingCount: (n: number) => void;
}) {
  const [items, setItems] = useState<AnonInviteForOwner[] | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(() => {
    api<ListAnonGroupInvitesResponse>('GET', `/api/anon-groups/${groupId}/invites`)
      .then((r) => setItems(r.items))
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) setBanner(errorMessage(e));
      });
  }, [groupId]);
  useEffect(() => load(), [load]);

  useEffect(() => {
    if (items) onPendingCount(items.filter((i) => i.status === 'pending_owner').length);
  }, [items, onPendingCount]);

  async function act(inv: AnonInviteForOwner, action: 'approve' | 'reject' | 'cancel') {
    setBusy(inv.id);
    setBanner(null);
    const base = `/api/anon-groups/${groupId}/invites/${inv.id}`;
    try {
      if (action === 'approve') {
        const r = await api<AnonInviteResponse>('POST', `${base}/approve`);
        setItems((list) => list?.map((i) => (i.id === inv.id ? r.invite : i)) ?? list);
      } else {
        if (action === 'reject') await api('POST', `${base}/reject`);
        else await api('DELETE', base);
        setItems((list) => list?.filter((i) => i.id !== inv.id) ?? list);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return;
      if (e instanceof ApiError && e.code === 'CONVERSATION_NOT_FOUND') load();
      setBanner(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog title="Yêu cầu chờ duyệt" onClose={onClose}>
      {banner && <Banner>{banner}</Banner>}
      {items && items.length === 0 && <p className="hint">{MESSAGES['I-AD02-05']}</p>}
      {items && items.length > 0 && (
        <ul className="member-list" aria-label="Lời mời đang chờ">
          {items.map((i) => (
            <li key={i.id} className="user-row invite-row">
              <Avatar id={i.id} name={i.invitee.displayName} />
              <span className="user-row-text">
                <span className="user-row-name">{i.invitee.displayName}</span>
                <span className="user-row-sub">
                  {STATUS_LABEL[i.status]} · Hết hạn sau {expiresInDays(i.expiresAt)} ngày
                </span>
              </span>
              <span className="row-actions">
                {i.status === 'pending_owner' ? (
                  <>
                    <button type="button" className="btn btn-ghost" disabled={busy !== null} onClick={() => void act(i, 'reject')}>
                      Từ chối
                    </button>
                    <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => void act(i, 'approve')}>
                      Duyệt
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn btn-ghost" disabled={busy !== null} onClick={() => void act(i, 'cancel')}>
                    Hủy lời mời
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="dialog-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Đóng
        </button>
      </div>
    </Dialog>
  );
}
