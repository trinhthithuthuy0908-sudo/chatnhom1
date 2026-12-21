/**
 * SCR-09 / SC-09 – Đổi mật khẩu (FRS-04; TK-04, TK-02). Đổi xong vẫn giữ trạng thái đăng nhập.
 */
import { useState, type FormEvent } from 'react';
import { checkPassword, type MessageKey } from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Banner, PasswordField, SubmitButton } from '../components/Field';
import { useToast } from '../state/toast';
import { PanelHeader } from './Home';

type Errors = { oldPassword?: MessageKey | null; newPassword?: MessageKey | null };

export function ChangePasswordPage() {
  const toast = useToast();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const checkOld = (v: string): MessageKey | null => (v ? null : 'E-GEN-02');
  const checkNew = (v: string): MessageKey | null => checkPassword(v.normalize('NFC'));

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setBanner(null);
    const next = { oldPassword: checkOld(oldPassword), newPassword: checkNew(newPassword) };
    setErrors(next);
    if (next.oldPassword || next.newPassword) return;
    setPending(true);
    try {
      await api('PUT', '/api/me/password', { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      toast.show('I-TK04');
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fields).length > 0) setErrors(e.fields);
      else if (!(e instanceof ApiError && e.status === 401)) setBanner(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="password-title">
      <PanelHeader id="password-title" title="Đổi mật khẩu" />
      <form className="panel-body form" onSubmit={onSubmit} noValidate>
        {banner && <Banner>{banner}</Banner>}
        <PasswordField
          id="oldPassword"
          label="Mật khẩu cũ"
          autoComplete="current-password"
          value={oldPassword}
          onChange={(e) => {
            setOldPassword(e.target.value);
            if (errors.oldPassword) setErrors((s) => ({ ...s, oldPassword: checkOld(e.target.value) }));
          }}
          onBlur={() => setErrors((s) => ({ ...s, oldPassword: checkOld(oldPassword) }))}
          error={errors.oldPassword}
        />
        <PasswordField
          id="newPassword"
          label="Mật khẩu mới"
          placeholder="Ít nhất 8 ký tự, có chữ và số"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) setErrors((s) => ({ ...s, newPassword: checkNew(e.target.value) }));
          }}
          onBlur={() => setErrors((s) => ({ ...s, newPassword: checkNew(newPassword) }))}
          error={errors.newPassword}
        />
        <SubmitButton pending={pending}>Lưu</SubmitButton>
      </form>
    </section>
  );
}
