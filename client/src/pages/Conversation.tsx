/**
 * SC-04 – Hội thoại 1-1 và nhóm (CH-01, CH-02, CH-03, TB-01, NH-02, NH-04; FRS-08, 09, 12, 14, 15, 17).
 * - Nhóm: đầu khung có tên nhóm, số thành viên, nút "Thông tin nhóm" (→ SC-07); tin của người khác
 *   có tên + avatar người gửi; tin hệ thống là dòng chữ xám ở giữa, kèm giờ.
 * - Bị xóa khỏi nhóm (`conversation:removed` reason removed) → I-NH03 rồi về SC-03; tự rời → về SC-03.
 * - Mở: A10 (đầu khung) + A11 (50 tin gần nhất). Người ngoài/không tồn tại → E-CH02-03 rồi về SC-03.
 * - Cuộn lên đầu: tải thêm 50 tin cũ hơn (before); hết tin thì hiện I-CH03 (ST-08).
 * - Gửi: qua Socket.IO `message:send` (KHÔNG qua REST), tin hiện ngay, chờ ack tối đa 10 giây;
 *   quá hạn hoặc mất kết nối → "Gửi lỗi" + "Gửi lại" với CÙNG clientMessageId (LLD 3.5.2, 3.9).
 * - Nhận: `message:new` của hội thoại đang mở được nối vào cuối, không trùng.
 * - Đã đọc: khi hội thoại đang mở VÀ tab đang hiển thị thì gọi A12 với id tin mới nhất (TB-01 R2).
 * - Kết nối lại: tải bù bằng `after` (UC-18).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MESSAGES,
  normalizeMessageContent,
  type ConversationDetailResponse,
  type ConversationRemovedPayload,
  type ConversationUpdatedPayload,
  type MemberChangedPayload,
  type MessageDTO,
  type MessageNewPayload,
  type MessagePage,
  type SendAck,
} from '@chat/shared';
import { api, ApiError } from '../api/http';
import { Avatar } from '../components/Avatar';
import { Composer } from '../components/Composer';
import { conversationTitle } from '../components/ConversationList';
import { formatTime, newClientMessageId } from '../lib/format';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';
import { PanelHeader } from './Home';

const ACK_TIMEOUT_MS = 10_000;

type Item =
  | { kind: 'saved'; message: MessageDTO }
  | { kind: 'pending' | 'failed'; clientMessageId: string; content: string; createdAt: string };

const keyOf = (it: Item) => (it.kind === 'saved' ? `m${it.message.id}` : `c${it.clientMessageId}`);

/** Gộp tin đã lưu vào danh sách: bỏ trùng theo id; thay tin đang chờ có cùng clientMessageId; giữ thứ tự id. */
function mergeSaved(items: Item[], incoming: MessageDTO[]): Item[] {
  if (incoming.length === 0) return items;
  const ids = new Set(items.flatMap((i) => (i.kind === 'saved' ? [i.message.id] : [])));
  const fresh = incoming.filter((m) => !ids.has(m.id));
  const doneClientIds = new Set(fresh.map((m) => m.clientMessageId).filter(Boolean));
  const saved = [
    ...items.flatMap((i) => (i.kind === 'saved' ? [i.message] : [])),
    ...fresh,
  ].sort((a, b) => a.id - b.id);
  const unsent = items.filter((i) => i.kind !== 'saved' && !doneClientIds.has(i.clientMessageId));
  return [...saved.map((message): Item => ({ kind: 'saved', message })), ...unsent];
}

export function ConversationPage() {
  const { id: idParam } = useParams();
  const conversationId = Number(idParam);
  const { user, socket } = useAuth();
  const { show: showToast } = useToast();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<ConversationDetailResponse | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const restoreFrom = useRef<number | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const notFound = useCallback(() => {
    showToast('E-CH02-03');
    navigate('/', { replace: true });
  }, [showToast, navigate]);

  // Mở hội thoại: A10 + A11
  useEffect(() => {
    if (!Number.isInteger(conversationId) || conversationId <= 0) return notFound();
    let cancelled = false;
    setDetail(null);
    setItems([]);
    setLoadError(false);
    stickToBottom.current = true;
    Promise.all([
      api<ConversationDetailResponse>('GET', `/api/conversations/${conversationId}`),
      api<MessagePage>('GET', `/api/conversations/${conversationId}/messages`),
    ])
      .then(([d, page]) => {
        if (cancelled) return;
        setDetail(d);
        setItems(page.items.map((message) => ({ kind: 'saved', message })));
        setHasMore(page.hasMore);
      })
      .catch((e) => {
        if (cancelled || (e instanceof ApiError && e.status === 401)) return;
        if (e instanceof ApiError && e.status === 404) return notFound();
        setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [conversationId, notFound]);

  const lastSavedId = (() => {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]!;
      if (it.kind === 'saved') return it.message.id;
    }
    return 0;
  })();

  // Nhận tin realtime + tải bù khi kết nối lại
  useEffect(() => {
    if (!socket) return;
    const onMessage = ({ message }: MessageNewPayload) => {
      if (message.conversationId !== conversationId) return;
      setItems((list) => mergeSaved(list, [message]));
    };
    const onReconnect = () => {
      const after = itemsRef.current.reduce((m, i) => (i.kind === 'saved' ? Math.max(m, i.message.id) : m), 0);
      if (!after) return;
      api<MessagePage>('GET', `/api/conversations/${conversationId}/messages?after=${after}`)
        .then((p) => setItems((list) => mergeSaved(list, p.items)))
        .catch(() => {});
    };
    // NH-03: đổi tên / thay đổi thành viên cập nhật đầu khung; bị xóa hoặc rời → về SC-03
    const onUpdated = ({ conversation }: ConversationUpdatedPayload) => {
      if (conversation.id !== conversationId) return;
      setDetail((d) => (d ? { ...d, conversation } : d));
    };
    const onMembers = (p: MemberChangedPayload) => {
      if (p.conversationId !== conversationId) return;
      setDetail((d) =>
        d ? { ...d, members: p.members, conversation: { ...d.conversation, memberCount: p.members.length } } : d,
      );
    };
    const onRemoved = (p: ConversationRemovedPayload) => {
      if (p.conversationId !== conversationId) return;
      if (p.reason === 'removed') showToast('I-NH03');
      navigate('/', { replace: true });
    };
    socket.on('message:new', onMessage);
    socket.on('connect', onReconnect);
    socket.on('conversation:updated', onUpdated);
    socket.on('member:changed', onMembers);
    socket.on('conversation:removed', onRemoved);
    return () => {
      socket.off('message:new', onMessage);
      socket.off('connect', onReconnect);
      socket.off('conversation:updated', onUpdated);
      socket.off('member:changed', onMembers);
      socket.off('conversation:removed', onRemoved);
    };
  }, [socket, conversationId, showToast, navigate]);

  // TB-01 R2: đang mở và tab đang hiển thị → đánh dấu đã đọc tới tin mới nhất
  useEffect(() => {
    if (!lastSavedId || !detail) return;
    const mark = () => {
      if (document.visibilityState !== 'visible') return;
      api('POST', `/api/conversations/${conversationId}/read`, { lastReadMessageId: lastSavedId }).catch(() => {});
    };
    mark();
    document.addEventListener('visibilitychange', mark);
    return () => document.removeEventListener('visibilitychange', mark);
  }, [conversationId, lastSavedId, detail]);

  // Cuộn: ở cuối khi có tin mới (nếu đang ở cuối); giữ nguyên vị trí khi chèn tin cũ lên đầu
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (restoreFrom.current !== null) {
      el.scrollTop = el.scrollHeight - restoreFrom.current;
      restoreFrom.current = null;
    } else if (stickToBottom.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [items]);

  const loadOlder = useCallback(() => {
    const first = itemsRef.current.find((i) => i.kind === 'saved');
    if (!first || first.kind !== 'saved' || loadingOlder || !hasMore) return;
    setLoadingOlder(true);
    setLoadError(false);
    api<MessagePage>('GET', `/api/conversations/${conversationId}/messages?before=${first.message.id}`)
      .then((p) => {
        restoreFrom.current = listRef.current ? listRef.current.scrollHeight - listRef.current.scrollTop : null;
        setItems((list) => mergeSaved(list, p.items));
        setHasMore(p.hasMore);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) return notFound();
        if (!(e instanceof ApiError && e.status === 401)) setLoadError(true);
      })
      .finally(() => setLoadingOlder(false));
  }, [conversationId, hasMore, loadingOlder, notFound]);

  function onScroll() {
    const el = listRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    if (el.scrollTop < 40) loadOlder();
  }

  // Gửi qua kênh realtime; quá 10 giây không có ack hoặc đang mất kết nối → "Gửi lỗi"
  const deliver = useCallback(
    (clientMessageId: string, content: string) => {
      const markFailed = () =>
        setItems((list) =>
          list.map((i) => (i.kind === 'pending' && i.clientMessageId === clientMessageId ? { ...i, kind: 'failed' } : i)),
        );
      if (!socket?.connected) return markFailed();
      socket
        .timeout(ACK_TIMEOUT_MS)
        .emit('message:send', { conversationId, content, clientMessageId }, (err: Error | null, ack: SendAck) => {
          if (err) return markFailed();
          if (ack.ok) return setItems((list) => mergeSaved(list, [ack.message]));
          if (ack.error.code === 'CONVERSATION_NOT_FOUND') return notFound();
          if (ack.error.code === 'SESSION_INVALID') return; // auth.tsx xử lý (UI-07)
          markFailed();
        });
    },
    [socket, conversationId, notFound],
  );

  function send(content: string) {
    const clientMessageId = newClientMessageId();
    stickToBottom.current = true;
    setItems((list) => [
      ...list,
      { kind: 'pending', clientMessageId, content: normalizeMessageContent(content), createdAt: new Date().toISOString() },
    ]);
    deliver(clientMessageId, content);
  }

  function retry(clientMessageId: string, content: string) {
    setItems((list) =>
      list.map((i) => (i.kind === 'failed' && i.clientMessageId === clientMessageId ? { ...i, kind: 'pending' } : i)),
    );
    deliver(clientMessageId, content);
  }

  const conv = detail?.conversation;
  const isGroup = conv?.type === 'group';
  const title = conv ? conversationTitle(conv) : '';
  const titleId = 'conversation-title';
  return (
    <section className="conversation" aria-labelledby={titleId}>
      <PanelHeader id={titleId} title={title}>
        {conv && <Avatar id={conv.peer?.id ?? conv.id} name={title} size="sm" />}
      </PanelHeader>
      {isGroup && conv && (
        <div className="group-bar">
          <span className="hint-inline">{conv.memberCount} thành viên</span>
          <Link to={`/c/${conv.id}/info`} className="btn btn-ghost">
            Thông tin nhóm
          </Link>
        </div>
      )}
      <div className="message-list" ref={listRef} onScroll={onScroll} aria-live="polite" aria-relevant="additions">
        {detail && (
          <div className="history-status">
            {loadingOlder && <span className="spinner" aria-label="Đang tải tin cũ hơn" />}
            {!loadingOlder && hasMore && (
              <button type="button" className="btn btn-ghost" onClick={loadOlder}>
                Xem tin cũ hơn
              </button>
            )}
            {!hasMore && <p className="hint">{MESSAGES['I-CH03']}</p>}
          </div>
        )}
        {loadError && <p className="hint error-text">{MESSAGES['E-CH03-01']}</p>}
        <ul className="messages">
          {items.map((it) => {
            // NH-04: tin hệ thống – dòng chữ xám ở giữa, không avatar, kèm giờ
            if (it.kind === 'saved' && it.message.type === 'system') {
              return (
                <li key={keyOf(it)} className="msg-system">
                  {it.message.content} · {formatTime(it.message.createdAt)}
                </li>
              );
            }
            const mine = it.kind !== 'saved' || it.message.sender?.id === user?.id;
            const content = it.kind === 'saved' ? it.message.content : it.content;
            const at = it.kind === 'saved' ? it.message.createdAt : it.createdAt;
            const sender = it.kind === 'saved' ? it.message.sender : null;
            const showSender = isGroup && !mine && sender;
            return (
              <li key={keyOf(it)} className={`msg ${mine ? 'msg-mine' : 'msg-other'}${it.kind === 'failed' ? ' msg-failed' : ''}`}>
                <div className={showSender ? 'msg-with-avatar' : undefined}>
                  {showSender && <Avatar id={sender.id} name={sender.displayName} size="sm" />}
                  <div className="bubble">
                    {showSender && <span className="msg-sender">{sender.displayName}</span>}
                    <p className="msg-content">{content}</p>
                    <span className="msg-meta">{it.kind === 'pending' ? 'Đang gửi…' : formatTime(at)}</span>
                  </div>
                </div>
                {it.kind === 'failed' && (
                  <p className="msg-error">
                    <span aria-hidden="true">⚠</span> Gửi lỗi{' '}
                    <button type="button" className="btn btn-ghost" onClick={() => retry(it.clientMessageId, it.content)}>
                      Gửi lại
                    </button>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <Composer onSend={send} disabled={!detail} />
    </section>
  );
}
