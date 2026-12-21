/**
 * SCR-15 / SC-15 – Mời thành viên (FRS-AD-02): dùng lại khung tìm người dùng (FRS-06). Bấm vào tên là gửi
 * lời mời (trưởng nhóm → I-AD02-01) hoặc đề xuất (thành viên thường → I-AD02-02). Kết quả tìm KHÔNG đánh dấu
 * ai đã là thành viên (khác SC-07) để không lộ danh sách thành viên (R-AD-06a).
 * Lỗi (chỉ trưởng nhóm có thể gặp): E-AD02-01, E-AD02-02, E-AD02-03, E-GEN-03.
 */
import { useState } from 'react';
import type { UserPublic } from '@chat/shared';
import { api, ApiError, errorMessage } from '../../api/http';
import { useToast } from '../../state/toast';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';
import { UserPicker } from '../UserPicker';

export function InviteMemberDialog({
  groupId,
  onClose,
  onNotFound,
}: {
  groupId: number;
  onClose: () => void;
  onNotFound: () => void;
}) {
  const { show } = useToast();
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function pick(u: UserPublic) {
    setPending(true);
    setBanner(null);
    try {
      const r = await fetchInvite(groupId, u.id);
      show(r === 201 ? 'I-AD02-01' : 'I-AD02-02');
      onClose();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return;
      if (e instanceof ApiError && e.code === 'CONVERSATION_NOT_FOUND') return onNotFound();
      setBanner(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title="Mời thành viên" onClose={onClose}>
      {banner && <Banner>{banner}</Banner>}
      <UserPicker label="Tìm đồng nghiệp" disabled={pending} onPick={(u) => void pick(u)} />
      <div className="dialog-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Đóng
        </button>
      </div>
    </Dialog>
  );
}

/** B9: trả mã HTTP để phân biệt mời (201) và đề xuất (202) – nội dung phản hồi của đề xuất luôn như nhau */
async function fetchInvite(groupId: number, userId: number): Promise<201 | 202> {
  const r = await api<{ invite?: unknown; result?: 'proposed' }>('POST', `/api/anon-groups/${groupId}/invites`, { userId });
  return r.result === 'proposed' ? 202 : 201;
}
