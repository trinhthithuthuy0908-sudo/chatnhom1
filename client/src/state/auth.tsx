/**
 * Trạng thái đăng nhập phía trình duyệt (TK-03).
 * - Tải trang: GET /api/me để biết phiên còn không (LLD 3.8.4).
 * - Đã đăng nhập: mở kết nối realtime; nhận session:ended thì về SCR-02.
 * - Mọi 401 về sau: hiện E-TK03-02 và về SCR-02, không giữ nội dung đang gõ (FRS UI-07).
 * Việc chuyển về SCR-02 do RequireAuth (App.tsx) đảm nhận khi status thành 'guest';
 * lý do kết thúc phiên được giữ ở `endedReason` để trang Đăng nhập hiện đúng thông báo.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import type { MeResponse, SessionEndedPayload, SocketErrorData, UserPublic } from '@chat/shared';
import { api, setUnauthorizedHandler } from '../api/http';
import { createSocket } from '../realtime/socket';

type Status = 'checking' | 'guest' | 'authed';
type AuthApi = {
  status: Status;
  user: UserPublic | null;
  /** Lý do phiên vừa kết thúc (null nếu chưa từng đăng nhập trong lần mở trang này) */
  endedReason: SessionEndedPayload['reason'] | null;
  /** Kết nối realtime duy nhất của ứng dụng (null khi chưa đăng nhập) – VS-2 dùng để gửi/nhận tin */
  socket: Socket | null;
  signedIn: (user: UserPublic) => void;
  updateUser: (user: UserPublic) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [user, setUser] = useState<UserPublic | null>(null);
  const [endedReason, setEndedReason] = useState<AuthApi['endedReason']>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  /**
   * Kết thúc phiên phía trình duyệt. Hàm này KHÔNG phụ thuộc useNavigate (đổi danh tính mỗi lần
   * chuyển trang) để kết nối realtime không bị đóng/mở lại khi người dùng chuyển màn hình.
   */
  const endSession = useCallback((reason: SessionEndedPayload['reason']) => {
    setEndedReason(reason);
    setUser(null);
    setStatus('guest');
  }, []);

  // Kiểm tra phiên khi tải trang
  useEffect(() => {
    let cancelled = false;
    api<MeResponse>('GET', '/api/me', undefined, { skipAuthRedirect: true })
      .then((r) => {
        if (cancelled) return;
        setUser(r.user);
        setStatus('authed');
      })
      .catch(() => !cancelled && setStatus('guest'));
    return () => {
      cancelled = true;
    };
  }, []);

  // 401 ở bất kỳ API nào khi đang đăng nhập → UI-07
  useEffect(() => {
    if (status !== 'authed') return;
    setUnauthorizedHandler(() => endSession('expired'));
    return () => setUnauthorizedHandler(null);
  }, [status, endSession]);

  // Kênh realtime chỉ mở khi đã đăng nhập
  useEffect(() => {
    if (status !== 'authed') return;
    const socket = createSocket();
    socket.on('session:ended', (p: SessionEndedPayload) => endSession(p.reason));
    socket.on('connect_error', (err: Error & { data?: SocketErrorData }) => {
      if (err.data?.code === 'SESSION_INVALID') endSession('expired');
      else if (err.data?.code === 'ORIGIN_NOT_ALLOWED') {
        console.error('Máy chủ từ chối kết nối realtime: ALLOWED_ORIGIN chưa khớp địa chỉ đang mở.');
      }
    });
    socket.connect();
    setSocket(socket);
    return () => {
      setSocket(null);
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [status, endSession]);

  const signedIn = useCallback((u: UserPublic) => {
    setEndedReason(null);
    setUser(u);
    setStatus('authed');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('POST', '/api/auth/logout', undefined, { skipAuthRedirect: true });
    } catch {
      // Máy chủ đã coi phiên là hết hạn (401) hoặc mất mạng: vẫn xóa trạng thái phía trình duyệt (UC U-06)
    }
    endSession('logout');
  }, [endSession]);

  const value = useMemo<AuthApi>(
    () => ({ status, user, endedReason, socket, signedIn, updateUser: setUser, logout }),
    [status, user, endedReason, socket, signedIn, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong AuthProvider');
  return ctx;
}
