/**
 * Hộp chọn một biệt danh rồi xác nhận – dùng cho "Xóa thành viên" (C-AD-03) và "Chuyển quyền trưởng nhóm" (C-AD-06)
 * ở SCR-14 (FRS-AD-05, FRS-AD-06; 10-ui-ux 3.16).
 * - Bước 1: danh sách biệt danh (KHÔNG có dòng của chính mình), chọn một dòng.
 * - Bước 2: câu xác nhận theo biệt danh đã chọn, nút "Hủy" / nút hành động.
 * Lỗi từ máy chủ hiện trong hộp (ví dụ E-AD06-02 – ST-AD-12); `onSubmit` trả câu lỗi hoặc null khi thành công.
 */
import { useId, useState } from 'react';
import { aliasLabel, type AnonAlias } from '@chat/shared';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';
import { AliasAvatar } from './AliasAvatar';

export function AliasPickDialog({
  title,
  aliases,
  actionLabel,
  danger = false,
  confirmText,
  onSubmit,
  onClose,
}: {
  title: string;
  /** Đã bỏ biệt danh của chính mình */
  aliases: AnonAlias[];
  actionLabel: string;
  danger?: boolean;
  confirmText: (label: string) => string;
  onSubmit: (alias: AnonAlias) => Promise<string | null>;
  onClose: () => void;
}) {
  const name = useId();
  const [picked, setPicked] = useState<AnonAlias | null>(null);
  const [step, setStep] = useState<'pick' | 'confirm'>('pick');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!picked) return;
    setPending(true);
    setError(null);
    const err = await onSubmit(picked);
    setPending(false);
    if (err) {
      setError(err);
      setPicked(null);
      setStep('pick'); // ST-AD-12: chọn lại trên danh sách đã tải lại
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      {error && <Banner>{error}</Banner>}
      {step === 'pick' ? (
        <>
          <fieldset className="alias-pick">
            <legend className="visually-hidden">Chọn biệt danh</legend>
            {aliases.map((a) => (
              <label key={a.code} className="user-row alias-option">
                <input
                  type="radio"
                  name={name}
                  value={a.code}
                  checked={picked?.code === a.code}
                  onChange={() => setPicked(a)}
                />
                <AliasAvatar alias={a} />
                <span className="user-row-name">{a.name}</span>
              </label>
            ))}
          </fieldset>
          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Hủy
            </button>
            <button
              type="button"
              className={danger ? 'btn btn-danger' : 'btn btn-primary'}
              disabled={!picked}
              onClick={() => setStep('confirm')}
            >
              {actionLabel}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{confirmText(aliasLabel(picked!))}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setStep('pick')}>
              Hủy
            </button>
            <button
              type="button"
              className={danger ? 'btn btn-danger' : 'btn btn-primary'}
              onClick={() => void submit()}
              disabled={pending}
              aria-busy={pending}
            >
              {actionLabel}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
