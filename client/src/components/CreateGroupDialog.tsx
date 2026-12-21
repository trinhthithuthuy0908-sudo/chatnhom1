/**
 * SC-06 – Tạo nhóm (FRS-11; NH-01): tên nhóm 1–100 ký tự; chọn ≥ 2 người khác (thẻ tên có "×");
 * trình duyệt kiểm tra trước, máy chủ kiểm tra lại. Thành công → mở SC-04 của nhóm mới.
 */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GROUP_MIN_OTHER_MEMBERS,
  MESSAGES,
  checkGroupName,
  messageText,
  normalizeGroupName,
  type GroupConversationResponse,
  type MessageKey,
  type UserPublic,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { useChat } from '../state/chat';
import { Dialog } from './Dialog';
import { Banner } from './Field';
import { UserPicker } from './UserPicker';

export function CreateGroupDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { upsert } = useChat();
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<UserPublic[]>([]);
  const [nameError, setNameError] = useState<MessageKey | null>(null);
  const [membersError, setMembersError] = useState<MessageKey | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const nErr = checkGroupName(normalizeGroupName(name));
    const mErr: MessageKey | null = picked.length < GROUP_MIN_OTHER_MEMBERS ? 'E-NH01-02' : null;
    setNameError(nErr);
    setMembersError(mErr);
    setBanner(null);
    if (nErr || mErr) return;
    setPending(true);
    try {
      const r = await api<GroupConversationResponse>('POST', '/api/conversations/group', {
        name,
        memberIds: picked.map((u) => u.id),
      });
      upsert(r.conversation);
      onClose();
      navigate(`/c/${r.conversation.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return;
      const code = err instanceof ApiError ? err.code : undefined;
      if (code === 'GROUP_NAME_INVALID') setNameError('E-NH01-01');
      else if (code === 'GROUP_MIN_MEMBERS') setMembersError('E-NH01-02');
      else setBanner(errorMessage(err)); // E-GEN-03 (người được chọn không còn), E-GEN-01
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title="Tạo nhóm" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {banner && <Banner>{banner}</Banner>}
        <div className="field">
          <label htmlFor="group-name">Tên nhóm</label>
          <input
            id="group-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={nameError !== null}
            aria-describedby={nameError ? 'group-name-error' : undefined}
          />
          {nameError && (
            <p id="group-name-error" className="field-error">
              {messageText(nameError)}
            </p>
          )}
        </div>
        <UserPicker
          label="Thêm thành viên"
          excludeIds={picked.map((u) => u.id)}
          onPick={(u) => {
            setPicked((list) => (list.some((x) => x.id === u.id) ? list : [...list, u]));
            setMembersError(null);
          }}
        />
        <p className="hint" aria-live="polite">
          Đã chọn: {picked.length} người
        </p>
        {picked.length > 0 && (
          <ul className="chips" aria-label="Thành viên đã chọn">
            {picked.map((u) => (
              <li key={u.id} className="chip">
                {u.displayName}
                <button
                  type="button"
                  className="chip-remove"
                  aria-label={`Bỏ chọn ${u.displayName}`}
                  onClick={() => setPicked((list) => list.filter((x) => x.id !== u.id))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {membersError && <p className="field-error">{MESSAGES[membersError]}</p>}
        <div className="dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn-primary" disabled={pending} aria-busy={pending}>
            Tạo nhóm
          </button>
        </div>
      </form>
    </Dialog>
  );
}
