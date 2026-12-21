/**
 * Ô nhập có nhãn thật, lỗi hiện ngay dưới ô kèm ⚠ (UI/UX ST-01, A-05, A-06; FRS UI-04).
 */
import { useState, type InputHTMLAttributes } from 'react';
import { messageText, type MessageKey } from '@chat/shared';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name'> & {
  id: string;
  label: string;
  error?: MessageKey | null;
};

export function TextField({ id, label, error, ...input }: Props) {
  const errId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        className="input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        {...input}
      />
      {error && (
        <p className="field-error" id={errId}>
          <span aria-hidden="true">⚠ </span>
          {messageText(error, id)}
        </p>
      )}
    </div>
  );
}

/** Ô mật khẩu luôn che ký tự, có nút hiện/ẩn (FRS UI-06). */
export function PasswordField({ id, label, error, ...input }: Omit<Props, 'type'>) {
  const [visible, setVisible] = useState(false);
  const errId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-with-button">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          className="input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          {...input}
        />
        <button
          type="button"
          className="btn btn-ghost"
          aria-pressed={visible}
          aria-label={visible ? `Ẩn ${label.toLocaleLowerCase('vi')}` : `Hiện ${label.toLocaleLowerCase('vi')}`}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? 'Ẩn' : 'Hiện'}
        </button>
      </div>
      {error && (
        <p className="field-error" id={errId}>
          <span aria-hidden="true">⚠ </span>
          {messageText(error, id)}
        </p>
      )}
    </div>
  );
}

/** Dải thông báo lỗi phía trên biểu mẫu (FRS UI-04). */
export function Banner({ children }: { children: string }) {
  return (
    <div className="banner banner-error" role="alert">
      <span aria-hidden="true">⚠</span> {children}
    </div>
  );
}

/** Nút chính: bị khóa và có biểu tượng xoay khi đang chờ máy chủ (FRS UI-05). */
export function SubmitButton({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-busy={pending || undefined}>
      {pending && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
