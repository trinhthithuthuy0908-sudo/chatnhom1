/**
 * SCR-17 / SC-17 – Hộp thoại "Rời nhóm" của trưởng nhóm (FRS-AD-06; R-AD-29, R-AD-30; 10-ui-ux 3.16).
 * - Lời dẫn C-AD-05. Bắt buộc chọn một trong hai:
 *   (a) "Chuyển quyền rồi rời nhóm" + chọn một biệt danh (không có chính mình) → nút "Chuyển quyền và rời nhóm";
 *   (b) "Giải tán nhóm" + dòng đỏ C-AD-07 (không khôi phục được) → nút "Giải tán nhóm".
 * - Nhóm chỉ còn trưởng nhóm → chỉ có lựa chọn (b) (R-AD-30, ST-AD-13).
 * Lỗi máy chủ (E-AD06-02 – ST-AD-12) hiện trong hộp; `onTransfer`/`onDissolve` trả câu lỗi hoặc null khi thành công.
 */
import { useId, useState } from 'react';
import { formatMessage, messageText, type AnonAlias } from '@chat/shared';
import { Dialog } from '../Dialog';
import { Banner } from '../Field';
import { AliasAvatar } from './AliasAvatar';

type Choice = 'transfer' | 'dissolve';

export function OwnerLeaveDialog({
  groupName,
  others,
  onTransfer,
  onDissolve,
  onClose,
}: {
  groupName: string;
  /** Biệt danh các thành viên khác (không có chính mình) */
  others: AnonAlias[];
  onTransfer: (alias: AnonAlias) => Promise<string | null>;
  onDissolve: () => Promise<string | null>;
  onClose: () => void;
}) {
  const choiceName = useId();
  const aliasName = useId();
  const canTransfer = others.length > 0;
  const [choice, setChoice] = useState<Choice | null>(canTransfer ? null : 'dissolve');
  const [picked, setPicked] = useState<AnonAlias | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = choice === 'dissolve' || (choice === 'transfer' && picked !== null);

  async function submit() {
    if (!ready) return;
    setPending(true);
    setError(null);
    const err = choice === 'transfer' ? await onTransfer(picked!) : await onDissolve();
    setPending(false);
    if (err) {
      setError(err);
      setPicked(null);
    }
  }

  return (
    <Dialog title="Rời nhóm" onClose={onClose}>
      <p>{messageText('C-AD-05')}</p>
      {error && <Banner>{error}</Banner>}
      <fieldset className="leave-choices">
        <legend className="visually-hidden">Chọn cách rời nhóm</legend>
        {canTransfer && (
          <div className="leave-choice">
            <label>
              <input
                type="radio"
                name={choiceName}
                checked={choice === 'transfer'}
                onChange={() => setChoice('transfer')}
              />{' '}
              Chuyển quyền rồi rời nhóm
            </label>
            {choice === 'transfer' && (
              <fieldset className="alias-pick">
                <legend>Chọn biệt danh</legend>
                {others.map((a) => (
                  <label key={a.code} className="user-row alias-option">
                    <input
                      type="radio"
                      name={aliasName}
                      value={a.code}
                      checked={picked?.code === a.code}
                      onChange={() => setPicked(a)}
                    />
                    <AliasAvatar alias={a} />
                    <span className="user-row-name">{a.name}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>
        )}
        <div className="leave-choice">
          <label>
            <input
              type="radio"
              name={choiceName}
              checked={choice === 'dissolve'}
              onChange={() => setChoice('dissolve')}
            />{' '}
            Giải tán nhóm
          </label>
          {choice === 'dissolve' && <p className="error-text">{formatMessage('C-AD-07', { 'tên nhóm': groupName })}</p>}
        </div>
      </fieldset>
      <div className="dialog-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Hủy
        </button>
        <button
          type="button"
          className={choice === 'dissolve' ? 'btn btn-danger' : 'btn btn-primary'}
          disabled={!ready || pending}
          aria-busy={pending}
          onClick={() => void submit()}
        >
          {choice === 'dissolve' ? 'Giải tán nhóm' : 'Chuyển quyền và rời nhóm'}
        </button>
      </div>
    </Dialog>
  );
}
