/**
 * SCR-12 / SC-12 – Lời mời của tôi (FRS-AD-02): mỗi dòng CHỈ có tên nhóm và "Bạn được mời vào nhóm ẩn danh",
 * không có người mời (R-AD-07). "Đồng ý" → báo biệt danh (R-AD-12a); "Từ chối" → dòng biến mất.
 * Lời mời không còn hiệu lực → E-CH02-03 và dòng biến mất (ST-AD-10); nhóm đầy → E-AD02-03 (ST-AD-11).
 */
import { useEffect, useState } from 'react';
import { MESSAGES, type AnonJoinedResponse } from '@chat/shared';
import { api, ApiError, errorMessage } from '../../api/http';
import { useAnon } from '../../state/anon';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';

export function AnonInvitesDialog({
  onClose,
  onJoined,
}: {
  onClose: () => void;
  onJoined: (r: AnonJoinedResponse) => void;
}) {
  const { invites, reloadInvites, removeInvite, reloadGroups } = useAnon();
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  // Tải lại mỗi lần mở (LLD 3.14.5)
  useEffect(() => reloadInvites(), [reloadInvites]);

  async function act(id: number, action: 'accept' | 'decline') {
    setBusy(id);
    setBanner(null);
    try {
      const r = await api<AnonJoinedResponse | undefined>('POST', `/api/anon-invites/${id}/${action}`);
      removeInvite(id);
      if (action === 'accept' && r) {
        reloadGroups();
        onJoined(r);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return;
      if (e instanceof ApiError && e.code === 'CONVERSATION_NOT_FOUND') removeInvite(id);
      setBanner(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog title="Lời mời" onClose={onClose}>
      {banner && <Banner>{banner}</Banner>}
      {invites && invites.length === 0 && <p className="hint">{MESSAGES['I-AD02-04']}</p>}
      {invites && invites.length > 0 && (
        <ul className="member-list" aria-label="Lời mời vào nhóm ẩn danh">
          {invites.map((i) => (
            <li key={i.id} className="user-row invite-row">
              <span className="anon-mask" aria-hidden="true">
                🎭
              </span>
              <span className="user-row-text">
                <span className="user-row-name">{i.groupName}</span>
                <span className="user-row-sub">{MESSAGES['I-AD02-03']}</span>
              </span>
              <span className="row-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={busy !== null}
                  onClick={() => void act(i.id, 'decline')}
                >
                  Từ chối
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy !== null}
                  aria-busy={busy === i.id}
                  onClick={() => void act(i.id, 'accept')}
                >
                  Đồng ý
                </button>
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
