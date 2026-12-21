/**
 * Trạng thái danh sách hội thoại và số chưa đọc phía trình duyệt (CH-06, TB-01).
 * - Tải A9 khi vào màn hình chính và MỖI LẦN kết nối realtime (tải bù sau khi mất kết nối – LLD 3.8.4).
 * - `message:new`: dòng hội thoại cập nhật trích đoạn và nhảy lên đầu; hội thoại chưa có thì tải lại A9.
 * - `unread:update`: cập nhật badge từng dòng và tổng; tiêu đề tab "(N) Chat nội bộ".
 * - VS-3 (nhóm): `conversation:updated` thêm/cập nhật dòng (nhóm mới, được thêm vào nhóm, đổi tên);
 *   `conversation:removed` bỏ dòng và tải lại tổng chưa đọc; `member:changed` cập nhật số thành viên.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  PREVIEW_LENGTH,
  type ConversationRemovedPayload,
  type ConversationSummary,
  type ConversationUpdatedPayload,
  type ListConversationsResponse,
  type MemberChangedPayload,
  type MessageNewPayload,
  type UnreadUpdatePayload,
} from '@chat/shared';
import { api, ApiError } from '../api/http';
import { tabTitle } from '../lib/format';
import { useAuth } from './auth';

type ChatApi = {
  /** null: đang tải lần đầu */
  conversations: ConversationSummary[] | null;
  totalUnread: number;
  loadError: boolean;
  reload: () => void;
  /** Thêm/cập nhật một hội thoại (sau A8) */
  upsert: (c: ConversationSummary) => void;
};

const ChatContext = createContext<ChatApi | null>(null);

const byRecent = (a: ConversationSummary, b: ConversationSummary) =>
  (b.lastMessageAt ?? b.createdAt).localeCompare(a.lastMessageAt ?? a.createdAt) ||
  (b.lastMessage?.id ?? 0) - (a.lastMessage?.id ?? 0) ||
  b.id - a.id;

export function ChatProvider({ children }: { children: ReactNode }) {
  const { socket } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[] | null>(null);
  const [totalUnread, setTotalUnread] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const listRef = useRef<ConversationSummary[] | null>(null);
  listRef.current = conversations;

  const reload = useCallback(() => {
    api<ListConversationsResponse>('GET', '/api/conversations')
      .then((r) => {
        setConversations(r.items);
        setTotalUnread(r.totalUnread);
        setLoadError(false);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) return;
        setLoadError(true);
      });
  }, []);

  useEffect(() => reload(), [reload]);

  const upsert = useCallback((c: ConversationSummary) => {
    setConversations((list) => {
      const rest = (list ?? []).filter((x) => x.id !== c.id);
      return [c, ...rest].sort(byRecent);
    });
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onConnect = () => reload();
    const onMessage = ({ message }: MessageNewPayload) => {
      // Hội thoại chưa có trong danh sách (người kia vừa nhắn lần đầu – CH-01 R4) → tải lại A9
      if (!listRef.current?.some((c) => c.id === message.conversationId)) {
        reload();
        return;
      }
      setConversations((list) =>
        list
          ?.map((c) =>
            c.id === message.conversationId
              ? {
                  ...c,
                  lastMessage: {
                    id: message.id,
                    type: message.type,
                    sender: message.sender,
                    createdAt: message.createdAt,
                    preview: [...message.content].slice(0, PREVIEW_LENGTH).join(''),
                  },
                  lastMessageAt: message.createdAt,
                }
              : c,
          )
          .sort(byRecent) ?? list,
      );
    };
    const onUnread = (p: UnreadUpdatePayload) => {
      setTotalUnread(p.totalUnread);
      setConversations((list) => list?.map((c) => (c.id === p.conversationId ? { ...c, unread: p.unread } : c)) ?? list);
    };
    const onUpdated = ({ conversation }: ConversationUpdatedPayload) => upsert(conversation);
    const onRemoved = ({ conversationId }: ConversationRemovedPayload) => {
      setConversations((list) => list?.filter((c) => c.id !== conversationId) ?? list);
      reload(); // tổng chưa đọc phải bỏ phần của nhóm vừa rời / bị xóa
    };
    const onMembers = ({ conversationId, members }: MemberChangedPayload) => {
      setConversations(
        (list) => list?.map((c) => (c.id === conversationId ? { ...c, memberCount: members.length } : c)) ?? list,
      );
    };
    socket.on('connect', onConnect);
    socket.on('message:new', onMessage);
    socket.on('unread:update', onUnread);
    socket.on('conversation:updated', onUpdated);
    socket.on('conversation:removed', onRemoved);
    socket.on('member:changed', onMembers);
    return () => {
      socket.off('connect', onConnect);
      socket.off('message:new', onMessage);
      socket.off('unread:update', onUnread);
      socket.off('conversation:updated', onUpdated);
      socket.off('conversation:removed', onRemoved);
      socket.off('member:changed', onMembers);
    };
  }, [socket, reload, upsert]);

  // TB-01: tổng chưa đọc trên tiêu đề tab
  useEffect(() => {
    document.title = tabTitle(totalUnread);
    return () => {
      document.title = 'Chat nội bộ';
    };
  }, [totalUnread]);


  const value = useMemo<ChatApi>(
    () => ({ conversations, totalUnread, loadError, reload, upsert }),
    [conversations, totalUnread, loadError, reload, upsert],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatApi {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat phải nằm trong ChatProvider');
  return ctx;
}
