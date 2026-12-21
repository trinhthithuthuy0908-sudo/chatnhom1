/**
 * SCR-08 / SC-08 – Hồ sơ cá nhân (FRS-05; TK-05). Tên đăng nhập chỉ xem; không có tải ảnh lên.
 */
import { useState, type FormEvent } from 'react';
import {
  checkDisplayName,
  normalizeDisplayName,
  type MessageKey,
  type UpdateProfileResponse,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Avatar } from '../components/Avatar';
import { Banner, SubmitButton, TextField } from '../components/Field';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { PanelHeader } from './Home';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [error, setError] = useState<MessageKey | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  if (!user) return null;

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setBanner(null);
    const err = checkDisplayName(normalizeDisplayName(displayName));
    setError(err);
    if (err) return;
    setPending(true);
    try {
      const r = await api<UpdateProfileResponse>('PUT', '/api/me', { displayName });
      updateUser(r.user);
      setDisplayName(r.user.displayName);
      toast.show('I-TK05');
    } catch (e) {
      if (e instanceof ApiError && e.fields.displayName) setError(e.fields.displayName);
      else if (!(e instanceof ApiError && e.status === 401)) setBanner(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="profile-title">
      <PanelHeader id="profile-title" title="Hồ sơ" />
      <form className="panel-body form" onSubmit={onSubmit} noValidate>
        {banner && <Banner>{banner}</Banner>}
        <div className="profile-avatar">
          <Avatar id={user.id} name={user.displayName} size="lg" />
        </div>
        <TextField id="profile-username" label="Tên đăng nhập" value={user.username} readOnly />
        <TextField
          id="displayName"
          label="Tên hiển thị"
          autoComplete="name"
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value);
            if (error) setError(checkDisplayName(normalizeDisplayName(e.target.value)));
          }}
          onBlur={() => setError(checkDisplayName(normalizeDisplayName(displayName)))}
          error={error}
        />
        <SubmitButton pending={pending}>Lưu</SubmitButton>
      </form>
    </section>
  );
}
