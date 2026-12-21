/**
 * SCR-01 / SC-01 – Đăng ký (FRS-01, FRS-02; TK-01, TK-02).
 * Kiểm tra trên trình duyệt khi rời ô và khi bấm "Đăng ký"; sai thì KHÔNG gửi lên máy chủ (AC-FRS01-3).
 */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  checkDisplayName,
  checkPassword,
  checkUsername,
  normalizeDisplayName,
  normalizeUsername,
  type MessageKey,
  type RegisterResponse,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Banner, PasswordField, SubmitButton, TextField } from '../components/Field';

type FieldName = 'username' | 'password' | 'displayName';
type Errors = Partial<Record<FieldName, MessageKey | null>>;

const check: Record<FieldName, (v: string) => MessageKey | null> = {
  username: (v) => checkUsername(normalizeUsername(v)),
  password: (v) => checkPassword(v.normalize('NFC')),
  displayName: (v) => checkDisplayName(normalizeDisplayName(v)),
};

export function RegisterPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<Record<FieldName, string>>({ username: '', password: '', displayName: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (f: FieldName, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    // Ô đang báo lỗi thì kiểm tra lại ngay khi gõ, để dòng lỗi không biến mất đúng lúc bấm nút
    // (bố cục co lại làm nút "Đăng ký" trượt khỏi con trỏ, cú bấm bị mất).
    setErrors((e) => (e[f] ? { ...e, [f]: check[f](v) } : e));
  };
  const blur = (f: FieldName) => setErrors((e) => ({ ...e, [f]: check[f](values[f]) }));

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setBanner(null);
    const next: Errors = {
      username: check.username(values.username),
      password: check.password(values.password),
      displayName: check.displayName(values.displayName),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setPending(true);
    try {
      const { user } = await api<RegisterResponse>('POST', '/api/auth/register', values, { skipAuthRedirect: true });
      navigate('/login', { state: { username: user.username, toast: 'I-TK01' } });
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        setErrors(err.fields as Errors);
        // FRS-01 E1: trùng tên thì xóa trắng ô mật khẩu, giữ các ô khác
        if (err.code === 'USERNAME_TAKEN') set('password', '');
      } else {
        setBanner(errorMessage(err));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Đăng ký</h1>
        {banner && <Banner>{banner}</Banner>}
        <TextField
          id="username"
          label="Tên đăng nhập"
          placeholder="vd: an.nguyen"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={values.username}
          onChange={(e) => set('username', e.target.value.toLowerCase())}
          onBlur={() => blur('username')}
          error={errors.username}
        />
        <PasswordField
          id="password"
          label="Mật khẩu"
          placeholder="Ít nhất 8 ký tự, có chữ và số"
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => set('password', e.target.value)}
          onBlur={() => blur('password')}
          error={errors.password}
        />
        <TextField
          id="displayName"
          label="Tên hiển thị"
          placeholder="vd: Nguyễn Văn An"
          autoComplete="name"
          value={values.displayName}
          onChange={(e) => set('displayName', e.target.value)}
          onBlur={() => blur('displayName')}
          error={errors.displayName}
        />
        <SubmitButton pending={pending}>Đăng ký</SubmitButton>
        <p className="auth-switch">
          <Link to="/login">Đã có tài khoản? Đăng nhập</Link>
        </p>
      </form>
    </main>
  );
}
