/**
 * SCR-13 / SC-13 – Màn hình nhóm ẩn danh (FRS-AD-03, FRS-AD-04; 10-ui-ux 3.16).
 * - Đầu: tên nhóm, "Bạn là {biệt danh}" luôn hiện (I-AD03-02, X-AD-01), nút "Thông tin nhóm"; dải cảnh báo cố định
 *   I-AD03-03 (X-AD-02).
 * - Khung tin: B5 tải 50 tin còn hạn, cuộn lên để tải thêm (R-AD-16a). Mỗi tin: biệt danh (emoji/ảnh chữ cái + tên quả)
 *   hoặc "Bạn" (R-AD-12), giờ gửi (UI-10), "còn {n} phút" / "còn dưới 1 phút" (R-AD-20). Tin hệ thống ở giữa, chữ
 *   nghiêng, cũng có thời gian còn lại. Trống → I-AD04-03.
 * - Tự gỡ tin đúng lúc `expiresAt` (đã bù lệch đồng hồ theo `serverNow` – FRS RR-AD-07), không cần tải lại trang;
 *   nhãn thời gian cập nhật mỗi 30 giây. `anon:messages_expired` (bộ hẹn giờ máy chủ) cũng gỡ tin.
 * - Gửi: `anon:send` có ack, chờ tối đa 10 giây; quá hạn/mất kết nối → "Gửi lỗi" + "Gửi lại" với CÙNG clientMsgId
 *   (FRS-17). Gửi quá nhanh → E-AD04-01 dưới ô soạn, nội dung được giữ lại (ST-AD-05).
 * - Nhận: `anon:message_new` của nhóm đang mở; kết nối lại → tải bù bằng `after`.
 * - Báo nhóm đang mở cho AnonProvider để tắt chấm "có tin mới" (R-AD-23).
 * - AD-05: trưởng nhóm thấy nút "Xóa" trên MỌI tin đã lưu (kể cả tin hệ thống), nhãn ẩn "Xóa tin của {biệt danh}",
 *   hỏi C-AD-01 trước khi xóa (R-AD-24). `anon:message_deleted` gỡ tin; `anon:messages_cleared` gỡ mọi tin đã lưu
 *   (tin hệ thống S-AD-05 đến ngay sau qua `anon:message_new` – R-AD-25). Thành viên thường không thấy nút.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MESSAGES,
  aliasLabel,
  anonTtlLabel,
  formatMessage,
  normalizeAnonContent,
  type AnonMessageDeletedPayload,
  type AnonMessageDTO,
  type AnonMessageNewPayload,
  type AnonMessagesClearedPayload,
  type AnonMessagePage,
  type AnonMessagesExpiredPayload,
  type AnonSendAck,
  type MessageKey,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { AliasAvatar } from '../components/anon/AliasAvatar';
import { ANON_COMPOSER_RULES, Composer } from '../components/Composer';
import { ConfirmDialog } from '../components/Dialog';
import { Banner } from '../components/Field';
import { anonRemainingLabel, formatTime, newClientMessageId } from '../lib/format';
import { useAnon } from '../state/anon';
import { useAuth } from '../state/auth';
import { useAnonGroup } from './useAnonGroup';

const ACK_TIMEOUT_MS = 10_000;
/** 10-ui-ux 3.16.6: nhãn thời gian còn lại cập nhật mỗi 30 giây */
const TICK_MS = 30_000;

type Item =
  | { kind: 'saved'; message: AnonMessageDTO }
  | { kind: 'pending' | 'failed'; clientMsgId: string; content: string; createdAt: string };

const keyOf = (it: Item) => (it.kind === 'saved' ? `m${it.message.id}` : `c${it.clientMsgId}`);

/**
 * Gộp tin đã lưu: bỏ trùng theo id, giữ thứ tự id. `doneClientMsgId`: tin đang chờ vừa được xác nhận (ack).
 * Tin `mine` đến qua `anon:message_new` (DTO không có clientMsgId) thay tin đang chờ đầu tiên có cùng nội dung.
 */
function mergeSaved(items: Item[], incoming: AnonMessageDTO[], doneClientMsgId?: string): Item[] {
  const ids = new Set(items.flatMap((i) => (i.kind === 'saved' ? [i.message.id] : [])));
  const fresh = incoming.filter((m) => !ids.has(m.id));
  let unsent = items.filter((i) => i.kind !== 'saved' && i.clientMsgId !== doneClientMsgId);
  if (doneClientMsgId === undefined) {
    for (const m of fresh) {
      if (!m.mine) continue;
      const idx = unsent.findIndex((i) => i.kind === 'pending' && i.content === m.content);
      if (idx >= 0) unsent = unsent.filter((_, k) => k !== idx);
    }
  }
  const saved = [...items.flatMap((i) => (i.kind === 'saved' ? [i.message] : [])), ...fresh].sort((a, b) => a.id - b.id);
  return [...saved.map((message): Item => ({ kind: 'saved', message })), ...unsent];
}

export function AnonGroupPage() {
  const groupId = Number(useParams().id);
  const { socket } = useAuth();
  const { setOpenGroup } = useAnon();
  const { detail, error, notFound, reload } = useAnonGroup(groupId);
  /** AD-05: tin đang chờ trưởng nhóm xác nhận xóa (C-AD-01) */
  const [toDelete, setToDelete] = useState<AnonMessageDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  /** Độ lệch giờ máy chủ − giờ máy người dùng (FRS RR-AD-07) */
  const offsetRef = useRef(0);
  const nowMs = useCallback(() => Date.now() + offsetRef.current, []);
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const restoreFrom = useRef<number | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const applyPage = useCallback((p: AnonMessagePage) => {
    offsetRef.current = Date.parse(p.serverNow) - Date.now();
  }, []);

  // R-AD-23: đang mở nhóm này → tắt chấm; rời màn hình → không còn nhóm nào đang mở
  useEffect(() => {
    setOpenGroup(groupId);
    return () => setOpenGroup(null);
  }, [groupId, setOpenGroup]);

  // Mở nhóm: B5 (50 tin còn hạn gần nhất)
  useEffect(() => {
    let cancelled = false;
    setItems([]);
    setLoaded(false);
    setLoadError(false);
    setSendError(null);
    stickToBottom.current = true;
    api<AnonMessagePage>('GET', `/api/anon-groups/${groupId}/messages`)
      .then((p) => {
        if (cancelled) return;
        applyPage(p);
        setItems(p.items.map((message) => ({ kind: 'saved', message })));
        setHasMore(p.hasMore);
        setLoaded(true);
      })
      .catch((e) => {
        if (cancelled || (e instanceof ApiError && e.status === 401)) return;
        if (e instanceof ApiError && e.status === 404) return; // useAnonGroup đã xử lý 404 của B3
        setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [groupId, applyPage]);

  // Nhận tin realtime, tin bị bộ hẹn giờ xóa, tải bù khi kết nối lại
  useEffect(() => {
    if (!socket) return;
    const onMessage = ({ groupId: g, message }: AnonMessageNewPayload) => {
      if (g !== groupId) return;
      setItems((list) => mergeSaved(list, [message]));
    };
    const onExpired = (p: AnonMessagesExpiredPayload) => {
      if (p.groupId !== groupId) return;
      const gone = new Set(p.messageIds);
      setItems((list) => list.filter((i) => i.kind !== 'saved' || !gone.has(i.message.id)));
    };
    const onDeleted = (p: AnonMessageDeletedPayload) => {
      if (p.groupId !== groupId) return;
      setItems((list) => list.filter((i) => i.kind !== 'saved' || i.message.id !== p.messageId));
    };
    const onCleared = (p: AnonMessagesClearedPayload) => {
      if (p.groupId !== groupId) return;
      setItems((list) => list.filter((i) => i.kind !== 'saved'));
      setHasMore(false);
    };
    const onReconnect = () => {
      const after = itemsRef.current.reduce((m, i) => (i.kind === 'saved' ? Math.max(m, i.message.id) : m), 0);
      api<AnonMessagePage>('GET', `/api/anon-groups/${groupId}/messages${after ? `?after=${after}` : ''}`)
        .then((p) => {
          applyPage(p);
          setItems((list) => mergeSaved(list, p.items));
        })
        .catch(() => {});
    };
    socket.on('anon:message_new', onMessage);
    socket.on('anon:messages_expired', onExpired);
    socket.on('anon:message_deleted', onDeleted);
    socket.on('anon:messages_cleared', onCleared);
    socket.on('connect', onReconnect);
    return () => {
      socket.off('anon:message_deleted', onDeleted);
      socket.off('anon:messages_cleared', onCleared);
      socket.off('anon:message_new', onMessage);
      socket.off('anon:messages_expired', onExpired);
      socket.off('connect', onReconnect);
    };
  }, [socket, groupId, applyPage]);

  // R-AD-20: gỡ tin đúng lúc hết hạn (hẹn giờ tới tin hết hạn sớm nhất)
  useEffect(() => {
    const times = items.flatMap((i) => (i.kind === 'saved' ? [Date.parse(i.message.expiresAt)] : []));
    if (times.length === 0) return;
    const delay = Math.max(0, Math.min(...times) - nowMs());
    const timer = setTimeout(() => {
      const now = nowMs();
      setItems((list) => list.filter((i) => i.kind !== 'saved' || Date.parse(i.message.expiresAt) > now));
    }, delay);
    return () => clearTimeout(timer);
  }, [items, nowMs]);

  // Nhãn "còn n phút" cập nhật mỗi 30 giây
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), TICK_MS);
    return () => clearInterval(timer);
  }, []);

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
    api<AnonMessagePage>('GET', `/api/anon-groups/${groupId}/messages?before=${first.message.id}`)
      .then((p) => {
        applyPage(p);
        restoreFrom.current = listRef.current ? listRef.current.scrollHeight - listRef.current.scrollTop : null;
        setItems((list) => mergeSaved(list, p.items));
        setHasMore(p.hasMore);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) return notFound();
        if (!(e instanceof ApiError && e.status === 401)) setLoadError(true);
      })
      .finally(() => setLoadingOlder(false));
  }, [groupId, hasMore, loadingOlder, notFound, applyPage]);

  function onScroll() {
    const el = listRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    if (el.scrollTop < 40) loadOlder();
  }

  /**
   * Gửi qua `anon:send`. Kết quả: true = đã xử lý xong (thành công, hoặc tin nằm lại với nhãn "Gửi lỗi");
   * false = máy chủ từ chối nội dung/tốc độ → bỏ tin đang chờ để Composer trả nội dung lại vào ô (ST-AD-05).
   */
  const deliver = useCallback(
    (clientMsgId: string, content: string, fromComposer: boolean): Promise<boolean> =>
      new Promise((resolve) => {
        const setKind = (kind: 'failed' | 'pending') =>
          setItems((list) => list.map((i) => (i.kind !== 'saved' && i.clientMsgId === clientMsgId ? { ...i, kind } : i)));
        const drop = () => setItems((list) => list.filter((i) => i.kind === 'saved' || i.clientMsgId !== clientMsgId));
        if (!socket?.connected) {
          setKind('failed');
          return resolve(true);
        }
        socket
          .timeout(ACK_TIMEOUT_MS)
          .emit('anon:send', { groupId, content, clientMsgId }, (err: Error | null, ack: AnonSendAck) => {
            if (err) {
              setKind('failed');
              return resolve(true);
            }
            if (ack.ok) {
              setSendError(null);
              setItems((list) => mergeSaved(list, [ack.message], clientMsgId));
              return resolve(true);
            }
            const code = ack.error.code;
            if (code === 'CONVERSATION_NOT_FOUND') {
              notFound();
              return resolve(true);
            }
            if (code === 'SESSION_INVALID') return resolve(true); // auth.tsx xử lý (UI-07)
            if (code === 'INTERNAL_ERROR') {
              setKind('failed');
              return resolve(true);
            }
            // Gửi quá nhanh, quá dài, rỗng: tin KHÔNG được lưu
            setSendError(MESSAGES[(ack.error.messageKey as MessageKey | null) ?? 'E-GEN-01'] ?? MESSAGES['E-GEN-01']);
            if (fromComposer) {
              drop();
              return resolve(false);
            }
            setKind('failed');
            resolve(true);
          });
      }),
    [socket, groupId, notFound],
  );

  function send(content: string): Promise<boolean> {
    const clientMsgId = newClientMessageId();
    stickToBottom.current = true;
    setItems((list) => [
      ...list,
      { kind: 'pending', clientMsgId, content: normalizeAnonContent(content), createdAt: new Date().toISOString() },
    ]);
    return deliver(clientMsgId, content, true);
  }

  function retry(clientMsgId: string, content: string) {
    setItems((list) => list.map((i) => (i.kind === 'failed' && i.clientMsgId === clientMsgId ? { ...i, kind: 'pending' } : i)));
    void deliver(clientMsgId, content, false);
  }

  /** B7 – trưởng nhóm xóa một tin (R-AD-24). 404: tin đã hết hạn/đã bị xóa → gỡ luôn; 403: mất quyền → tải lại B3. */
  async function deleteMessage(m: AnonMessageDTO) {
    setDeleting(true);
    setDeleteError(null);
    const gone = () => setItems((list) => list.filter((i) => i.kind !== 'saved' || i.message.id !== m.id));
    try {
      await api('DELETE', `/api/anon-groups/${groupId}/messages/${m.id}`);
      gone();
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) {
        if (e instanceof ApiError && e.status === 404) {
          gone();
          reload(); // nếu chính mình không còn là thành viên → useAnonGroup về SC-03
        } else {
          if (e instanceof ApiError && e.status === 403) reload();
          setDeleteError(errorMessage(e));
        }
      }
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const isOwner = detail?.myRole === 'owner';
  const deleteButton = (m: AnonMessageDTO, label: string) =>
    isOwner ? (
      <button
        type="button"
        className="btn btn-ghost msg-delete"
        aria-label={`Xóa tin của ${label}`}
        title="Xóa"
        onClick={() => setToDelete(m)}
      >
        Xóa
      </button>
    ) : null;

  const now = nowMs();
  const visible = items.filter((i) => i.kind !== 'saved' || Date.parse(i.message.expiresAt) > now);

  return (
    <section className="conversation anon-group" aria-labelledby="anon-group-title">
      <header className="panel-header">
        <Link to="/" className="btn btn-ghost back-link" aria-label="Quay lại danh sách">
          ←
        </Link>
        <div className="anon-group-title">
          <h2 id="anon-group-title">{detail?.group.name ?? ''}</h2>
          {detail && (
            <p className="anon-you">
              <AliasAvatar alias={detail.myAlias} />
              <span>{formatMessage('I-AD03-02', { 'biệt danh': aliasLabel(detail.myAlias) })}</span>
            </p>
          )}
        </div>
        {detail && (
          <Link to={`/a/${groupId}/info`} className="btn btn-ghost">
            Thông tin nhóm
          </Link>
        )}
      </header>
      {detail && (
        <p className="anon-warning" role="note">
          <span aria-hidden="true">⚠ </span>
          {formatMessage('I-AD03-03', { 'thời gian tự xóa': anonTtlLabel(detail.messageTtlSeconds) })}
        </p>
      )}
      {error && <Banner>{error}</Banner>}
      {deleteError && <Banner>{deleteError}</Banner>}
      <div className="message-list" ref={listRef} onScroll={onScroll} aria-live="polite" aria-relevant="additions">
        {loaded && hasMore && (
          <div className="history-status">
            {loadingOlder ? (
              <span className="spinner" aria-label="Đang tải tin cũ hơn" />
            ) : (
              <button type="button" className="btn btn-ghost" onClick={loadOlder}>
                Xem tin cũ hơn
              </button>
            )}
          </div>
        )}
        {loadError && <p className="hint error-text">{MESSAGES['E-CH03-01']}</p>}
        {loaded && detail && visible.length === 0 && (
          <p className="empty-state">
            {formatMessage('I-AD04-03', { 'thời gian tự xóa': anonTtlLabel(detail.messageTtlSeconds) })}
          </p>
        )}
        <ul className="messages">
          {visible.map((it) => {
            if (it.kind === 'saved' && it.message.type === 'system') {
              return (
                <li key={keyOf(it)} className="msg-system anon-system">
                  {it.message.content} · {anonRemainingLabel(it.message.expiresAt, now)}
                  {deleteButton(it.message, 'hệ thống')}
                </li>
              );
            }
            const saved = it.kind === 'saved' ? it.message : null;
            const mine = !saved || saved.mine;
            const name = mine ? 'Bạn' : saved?.alias ? aliasLabel(saved.alias) : '';
            const content = saved ? saved.content : it.kind !== 'saved' ? it.content : '';
            const sentAt = formatTime(saved ? saved.createdAt : it.kind !== 'saved' ? it.createdAt : '');
            const meta = it.kind === 'pending' ? 'Đang gửi…' : saved ? `${sentAt} · ${anonRemainingLabel(saved.expiresAt, now)}` : sentAt;
            return (
              <li
                key={keyOf(it)}
                className={`msg ${mine ? 'msg-mine' : 'msg-other'}${it.kind === 'failed' ? ' msg-failed' : ''}`}
                aria-label={`${name}, ${meta}: ${content}`}
              >
                <div className={!mine && saved?.alias ? 'msg-with-avatar' : undefined}>
                  {!mine && saved?.alias && <AliasAvatar alias={saved.alias} />}
                  <div className="bubble">
                    <span className="msg-sender">{mine ? 'Bạn' : saved?.alias?.name}</span>
                    <p className="msg-content">{content}</p>
                    <span className="msg-meta">{meta}</span>
                  </div>
                  {saved && deleteButton(saved, name)}
                </div>
                {it.kind === 'failed' && (
                  <p className="msg-error">
                    <span aria-hidden="true">⚠</span> Gửi lỗi{' '}
                    <button type="button" className="btn btn-ghost" onClick={() => retry(it.clientMsgId, it.content)}>
                      Gửi lại
                    </button>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {toDelete && (
        <ConfirmDialog
          title={MESSAGES['C-AD-01']}
          confirmLabel="Xóa"
          pending={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={() => void deleteMessage(toDelete)}
        />
      )}
      <Composer onSend={send} disabled={!detail || !loaded} rules={ANON_COMPOSER_RULES} error={sendError} />
    </section>
  );
}
