/**
 * Điều hướng (FRS 3.1; UI-08): chưa đăng nhập mở SCR-03..09 → về SCR-02;
 * đã đăng nhập mở SCR-01/02 → về SCR-03.
 */
import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AnonGroupPage } from './pages/AnonGroup';
import { AnonGroupInfoPage } from './pages/AnonGroupInfo';
import { ChangePasswordPage } from './pages/ChangePassword';
import { ConversationPage } from './pages/Conversation';
import { GroupInfoPage } from './pages/GroupInfo';
import { HomeLayout, WelcomePane } from './pages/Home';
import { LoginPage } from './pages/Login';
import { ProfilePage } from './pages/Profile';
import { RegisterPage } from './pages/Register';
import { useAuth } from './state/auth';
import { AnonProvider } from './state/anon';
import { ChatProvider } from './state/chat';

function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'checking') return <div className="page-loading" aria-busy="true" />;
  return status === 'authed' ? <>{children}</> : <Navigate to="/login" replace />;
}

function RequireGuest({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'checking') return <div className="page-loading" aria-busy="true" />;
  return status === 'guest' ? <>{children}</> : <Navigate to="/" replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/register" element={<RequireGuest><RegisterPage /></RequireGuest>} />
      <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
      <Route element={<RequireAuth><ChatProvider><AnonProvider><HomeLayout /></AnonProvider></ChatProvider></RequireAuth>}>
        <Route index element={<WelcomePane />} />
        <Route path="c/:id" element={<ConversationPage />} />
        <Route path="c/:id/info" element={<GroupInfoPage />} />
        {/* AD – Nhóm chat ẩn danh: SC-13, SC-14 */}
        <Route path="a/:id" element={<AnonGroupPage />} />
        <Route path="a/:id/info" element={<AnonGroupInfoPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="password" element={<ChangePasswordPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
