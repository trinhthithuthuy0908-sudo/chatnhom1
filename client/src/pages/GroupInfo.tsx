/**
 * SC-07 – Thông tin nhóm và quản lý thành viên (FRS-13; NH-03, NH-04).
 * Hiển thị theo vai trò (FRS-13, SCR-07 bản 0.3 – OQ-70):
 * - Trưởng nhóm: ô "Tên nhóm" luôn hiện kèm nút "Lưu"; "Thêm thành viên" → tìm người → bấm vào tên là thêm ngay
 *   (dòng có chữ "Thêm"; người đã thuộc nhóm hiện "Đã là thành viên", không bấm được); "Xóa" cạnh mỗi thành viên
 *   khác (có xác nhận); KHÔNG có "Rời nhóm".
 * - Thành viên thường: tên nhóm dạng chữ, danh sách thành viên và nút "Rời nhóm" (có xác nhận).
 * Giao diện chỉ ẩn nút; quyền thật được kiểm tra ở máy chủ (403 NOT_GROUP_OWNER → E-NH03-01).
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  checkGroupName,
  messageText,
  normalizeGroupName,
  type ConversationDetailResponse,
  type ConversationRemovedPayload,
  type ConversationUpdatedPayload,
  type GroupConversationResponse,
  type MemberChangedPayload,
  type MessageKey,
  type UserPublic,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/Dialog';
import { Banner } from '../components/Field';
import { UserPicker } from '../components/UserPicker';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { PanelHeader } from './Home';

type Confirm = { kind: 'remove'; user: UserPublic } | { kind: 'leave' } | null;

export function GroupInfoPage() {
  const conversationId = Number(useParams().id);
  const { user, socket } = useAuth();
  const { show: showToast } = useToast();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<ConversationDetailResponse | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  /** Bản sửa dở của ô "Tên nhóm"; null = chưa sửa, ô hiện đúng tên hiện tại */
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<MessageKey | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [pending, setPending] = useState(false);

  const notFound = useCallback(() => {
    showToast('E-CH02-03');
    navigate('/', { replace: true });
  }, [showToast, navigate]);

  const load = useCallback(() => {
    api<ConversationDetailResponse>('GET', `/api/conversations/${conversationId}`)
      .then((d) => {
        if (d.conversation.type !== 'group') return navigate(`/c/${conversationId}`, { replace: true });
        setDetail(d);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) return notFound();
        if (!(e instanceof ApiError && e.status === 401)) setBanner(errorMessage(e));
      });
  }, [conversationId, navigate, notFound]);

  useEffect(() => load(), [load]);

  // Ô "Tên nhóm" luôn có sẵn tên hiện tại ngay khi hiện (FRS-13: "thấy sẵn ô Tên nhóm"), kể cả khi đổi tên
  // từ nơi khác, trừ khi người dùng đang sửa dở. Tính trực tiếp khi render, không đồng bộ qua useEffect,
  // để không có lần hiển thị nào ô đã hiện mà còn rỗng.
  const name = nameDraft ?? detail?.conversation.name ?? '';

  useEffect(() => {
    if (!socket) return;
    const onMembers = (p: MemberChangedPayload) => {
      if (p.conversationId === conversationId) setDetail((d) => (d ? { ...d, members: p.members } : d));
    };
    const onUpdated = ({ conversation }: ConversationUpdatedPayload) => {
      if (conversation.id === conversationId) setDetail((d) => (d ? { ...d, conversation } : d));
    };
    const onRemoved = (p: ConversationRemovedPayload) => {
      if (p.conversationId !== conversationId) return;
      if (p.reason === 'removed') showToast('I-NH03');
      navigate('/', { replace: true });
    };
    socket.on('member:changed', onMembers);
    socket.on('conversation:updated', onUpdated);
    socket.on('conversation:removed', onRemoved);
    return () => {
      socket.off('member:changed', onMembers);
      socket.off('conversation:updated', onUpdated);
      socket.off('conversation:removed', onRemoved);
    };
  }, [socket, conversationId, showToast, navigate]);

  /** Lỗi chung của các thao tác: 404 → về SC-03; còn lại hiện dải thông báo (E-NH03-01, E-NH03-02, E-GEN-03…) */
  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) return;
    if (e instanceof ApiError && e.code === 'CONVERSATION_NOT_FOUND') return notFound();
    setBanner(errorMessage(e));
  }

  async function run(action: () => Promise<void>) {
    setPending(true);
    setBanner(null);
    try {
      await action();
    } catch (e) {
      fail(e);
    } finally {
      setPending(false);
    }
  }

  function saveName(e: FormEvent) {
    e.preventDefault();
    const err = checkGroupName(normalizeGroupName(name));
    setNameError(err);
    if (err) return;
    void run(async () => {
      const r = await api<GroupConversationResponse>('PATCH', `/api/conversations/${conversationId}`, { name });
      setDetail((d) => (d ? { ...d, conversation: r.conversation } : d));
      setNameDraft(null);
    });
  }

  /** Bấm vào tên trong kết quả tìm là thêm ngay (FRS-13 bản 0.3) */
  function addMember(u: UserPublic) {
    void run(async () => {
      await api('POST', `/api/conversations/${conversationId}/members`, { userId: u.id });
      setAdding(false);
      load();
    });
  }

  if (!detail) {
    return (
      <section className="panel">
        <PanelHeader id="group-info-title" title="Thông tin nhóm" />
        <div className="panel-body">{banner && <Banner>{banner}</Banner>}</div>
      </section>
    );
  }

  const isOwner = detail.conversation.myRole === 'owner';
  const groupName = detail.conversation.name ?? '';
  return (
    <section className="panel" aria-labelledby="group-info-title">
      <PanelHeader id="group-info-title" title="Thông tin nhóm" />
      <div className="panel-body">
        {banner && <Banner>{banner}</Banner>}
        <p>
          <Link to={`/c/${conversationId}`}>← Quay lại hội thoại</Link>
        </p>

        <div className="group-name-row">
          <Avatar id={detail.conversation.id} name={groupName} size="lg" />
          {isOwner ? (
            <form onSubmit={saveName} noValidate className="field rename-form">
              <label htmlFor="rename-input">Tên nhóm</label>
              <div className="input-with-button">
                <input
                  id="rename-input"
                  className="input"
                  value={name}
                  autoComplete="off"
                  onChange={(e) => setNameDraft(e.target.value)}
                  aria-invalid={nameError !== null}
                  aria-describedby={nameError ? 'rename-error' : undefined}
                />
                <button type="submit" className="btn btn-primary" disabled={pending}>
                  Lưu
                </button>
              </div>
              {nameError && (
                <p id="rename-error" className="field-error">
                  {messageText(nameError)}
                </p>
              )}
            </form>
          ) : (
            <h3 className="group-name">{groupName}</h3>
          )}
        </div>

        <h3>Thành viên ({detail.members.length})</h3>
        <ul className="member-list">
          {detail.members.map((m) => (
            <li key={m.user.id} className="user-row">
              <Avatar id={m.user.id} name={m.user.displayName} />
              <span className="user-row-text">
                <span className="user-row-name">
                  {m.user.displayName}
                  {m.user.id === user?.id && ' (Bạn)'}
                </span>
                <span className="user-row-sub">{m.user.username}</span>
              </span>
              {m.role === 'owner' && <span className="role-tag">Trưởng nhóm</span>}
              {isOwner && m.role !== 'owner' && (
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm({ kind: 'remove', user: m.user })}>
                  Xóa
                </button>
              )}
            </li>
          ))}
        </ul>

        {isOwner &&
          (!adding ? (
            <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
              Thêm thành viên
            </button>
          ) : (
            <div className="add-member">
              <UserPicker
                label="Thêm thành viên"
                memberIds={detail.members.map((m) => m.user.id)}
                actionLabel="Thêm"
                disabled={pending}
                onPick={addMember}
              />
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>
                  Đóng
                </button>
              </div>
            </div>
          ))}

        {!isOwner && (
          <button type="button" className="btn btn-ghost danger-text" onClick={() => setConfirm({ kind: 'leave' })}>
            Rời nhóm
          </button>
        )}
      </div>

      {confirm?.kind === 'remove' && (
        <ConfirmDialog
          title={`Xóa ${confirm.user.displayName} khỏi nhóm?`}
          confirmLabel="Xóa"
          pending={pending}
          onCancel={() => setConfirm(null)}
          onConfirm={() =>
            void run(async () => {
              await api('DELETE', `/api/conversations/${conversationId}/members/${confirm.user.id}`);
              setConfirm(null);
              load();
            }).finally(() => setConfirm(null))
          }
        />
      )}
      {confirm?.kind === 'leave' && (
        <ConfirmDialog
          title={`Bạn chắc chắn muốn rời nhóm ${groupName}?`}
          confirmLabel="Rời nhóm"
          pending={pending}
          onCancel={() => setConfirm(null)}
          onConfirm={() =>
            void run(async () => {
              await api('POST', `/api/conversations/${conversationId}/leave`);
              navigate('/', { replace: true });
            }).finally(() => setConfirm(null))
          }
        />
      )}
    </section>
  );
}
