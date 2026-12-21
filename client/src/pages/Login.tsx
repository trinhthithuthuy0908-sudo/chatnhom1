/**
 * SCR-02 / SC-02 – Đăng nhập (FRS-03; TK-03).
 * Lỗi hiện ở dải thông báo; sai thông tin thì xóa trắng ô mật khẩu (FRS-03 E2).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { isMessageKey, messageText, type MeResponse } from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Banner, PasswordField, SubmitButton, TextField } from '../components/Field';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

type LoginState = { username?: string; toast?: string } | null;

export function LoginPage() {
  const location = useLocation();
  const state = location.state as LoginState;
  const { signedIn, endedReason } = useAuth();
  const toast = useToast();
  const [username, setUsername] = useState(state?.username ?? '');
  const [password, setPassword] = useState('');
  // UI-07: phiên hết hạn hoặc bị hủy ở máy chủ → E-TK03-02 trên SCR-02
  const [banner, setBanner] = useState<string | null>(
    endedReason === 'expired' ? messageText('E-TK03-02') : null,
  );
  const [pending, setPending] = useState(false);
  const shownToast = useRef(false);

  // I-TK01 sau khi đăng ký thành công (FRS-01 bước 5)
  useEffect(() => {
    if (!shownToast.current && isMessageKey(state?.toast)) {
      shownToast.current = true;
      toast.show(state!.toast as 'I-TK01');
    }
  }, [state, toast]);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!username.trim() || !password) {
      setBanner(messageText('E-TK03-03'));
      return;
    }
    setPending(true);
    setBanner(null);
    try {
      const r = await api<MeResponse>('POST', '/api/auth/login', { username, password }, { skipAuthRedirect: true });
      signedIn(r.user); // RequireGuest tự chuyển sang SCR-03
    } catch (err) {
      setBanner(errorMessage(err));
      if (err instanceof ApiError && err.status === 401) setPassword('');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Đăng nhập</h1>
        {banner && <Banner>{banner}</Banner>}
        <TextField
          id="username"
          label="Tên đăng nhập"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <PasswordField
          id="password"
          label="Mật khẩu"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <SubmitButton pending={pending}>Đăng nhập</SubmitButton>
        <p className="auth-switch">
          <Link to="/register">Chưa có tài khoản? Đăng ký</Link>
        </p>
      </form>
    </main>
  );
}
