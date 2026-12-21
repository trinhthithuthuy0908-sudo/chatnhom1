/**
 * SCR-11 / SC-11 – Tạo nhóm ẩn danh (FRS-AD-01): tên nhóm 1–100 ký tự sau khi bỏ khoảng trắng hai đầu
 * (R-AD-01); trình duyệt kiểm tra trước, máy chủ kiểm tra lại. Thành công → báo biệt danh (R-AD-12a).
 */
import { useState, type FormEvent } from 'react';
import {
  ANON_MESSAGE_TTL_SECONDS_DEFAULT,
  anonTtlLabel,
  checkGroupName,
  messageText,
  normalizeGroupName,
  type AnonJoinedResponse,
  type MessageKey,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../../api/http';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';

export function CreateAnonGroupDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (r: AnonJoinedResponse) => void;
}) {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<MessageKey | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const err = checkGroupName(normalizeGroupName(name));
    setNameError(err);
    setBanner(null);
    if (err) return;
    setPending(true);
    try {
      onCreated(await api<AnonJoinedResponse>('POST', '/api/anon-groups', { name }));
    } catch (e2) {
      if (e2 instanceof ApiError && e2.status === 401) return;
      if (e2 instanceof ApiError && e2.code === 'GROUP_NAME_INVALID') setNameError('E-NH01-01');
      else setBanner(errorMessage(e2));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title="Tạo nhóm ẩn danh" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {banner && <Banner>{banner}</Banner>}
        <div className="field">
          <label htmlFor="anon-group-name">Tên nhóm</label>
          <input
            id="anon-group-name"
            className="input"
            placeholder="vd: Hội trà chiều"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={nameError !== null}
            aria-describedby={nameError ? 'anon-group-name-error' : 'anon-group-name-hint'}
          />
          {nameError && (
            <p id="anon-group-name-error" className="field-error">
              {messageText(nameError)}
            </p>
          )}
        </div>
        <p id="anon-group-name-hint" className="hint-inline">
          Thành viên sẽ mang biệt danh là tên một loại quả. Tin nhắn tự xóa sau{' '}
          {anonTtlLabel(ANON_MESSAGE_TTL_SECONDS_DEFAULT)}.
        </p>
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
