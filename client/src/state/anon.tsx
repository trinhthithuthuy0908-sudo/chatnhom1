/**
 * Trạng thái nhóm ẩn danh phía trình duyệt (AD – FRS SCR-10, SCR-12).
 * - Tải B2 (nhóm của tôi) và B17 (lời mời đang chờ tôi) khi vào màn hình chính và MỖI LẦN kết nối realtime
 *   (tải bù – LLD 3.14.5).
 * - `anon:invite_new` (kind 'invite'): tải lại lời mời → số trên nút "Lời mời" tăng không cần tải lại trang.
 * - `anon:member_changed` của một nhóm chưa có trong danh sách: tải lại danh sách nhóm.
 * - `anon:group_dissolved`: bỏ nhóm khỏi danh sách và hiện I-AD06-02 (R-AD-29b).
 * - `anon:removed`: bỏ nhóm khỏi danh sách ở MỌI tab; bị trưởng nhóm xóa (`removed`) thì hiện I-NH03 (ST-AD-07, R-AD-26);
 *   tự rời (`left`) thì không báo gì thêm (R-AD-28).
 * - `anon:owner_granted`: hiện I-AD06-01 và tải lại danh sách nhóm (vai trò mới – R-AD-32, ST-AD-09).
 * - Chấm "có tin mới" (R-AD-23, OQ-87): `anon:message_new` là tin VĂN BẢN của NGƯỜI KHÁC ở một nhóm đang không
 *   mở → bật chấm của nhóm đó. Mở nhóm (setOpenGroup) → tắt chấm của nhóm. Chỉ giữ trong bộ nhớ trình duyệt:
 *   tải lại trang thì mất. Không đếm số.
 * Không đụng tới danh sách hội thoại và số chưa đọc của MVP (BRD C-06; R-AD-23: không tính vào TB-01).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  AnonGroupDissolvedPayload,
  AnonGroupSummary,
  AnonInviteForMe,
  AnonInviteNewPayload,
  AnonMemberChangedPayload,
  AnonMessageNewPayload,
  AnonOwnerGrantedPayload,
  AnonRemovedPayload,
  ListAnonGroupsResponse,
  ListMyAnonInvitesResponse,
} from '@chat/shared';
import { api, ApiError } from '../api/http';
import { useAuth } from './auth';
import { useToast } from './toast';

type AnonApi = {
  /** null: đang tải lần đầu */
  groups: AnonGroupSummary[] | null;
  /** Lời mời `pending_invitee` còn hạn gửi tới tôi; null: đang tải lần đầu */
  invites: AnonInviteForMe[] | null;
  groupsError: boolean;
  reloadGroups: () => void;
  reloadInvites: () => void;
  removeInvite: (id: number) => void;
  /** Bỏ một nhóm khỏi danh sách ngay (sau khi rời, chuyển quyền rồi rời, giải tán) */
  removeGroup: (id: number) => void;
  /** R-AD-23: mã các nhóm đang có chấm "có tin mới" */
  newMessageGroups: ReadonlySet<number>;
  /** SC-13 báo nhóm đang mở (null khi rời màn hình) → tắt chấm của nhóm đó */
  setOpenGroup: (groupId: number | null) => void;
};

const AnonContext = createContext<AnonApi | null>(null);

export function AnonProvider({ children }: { children: ReactNode }) {
  const { socket } = useAuth();
  const { show: showToast } = useToast();
  const [groups, setGroups] = useState<AnonGroupSummary[] | null>(null);
  const [invites, setInvites] = useState<AnonInviteForMe[] | null>(null);
  const [groupsError, setGroupsError] = useState(false);
  const groupsRef = useRef<AnonGroupSummary[] | null>(null);
  groupsRef.current = groups;
  const [newMessageGroups, setNewMessageGroups] = useState<ReadonlySet<number>>(() => new Set());
  const openGroupRef = useRef<number | null>(null);

  const clearDot = useCallback((groupId: number) => {
    setNewMessageGroups((cur) => {
      if (!cur.has(groupId)) return cur;
      const next = new Set(cur);
      next.delete(groupId);
      return next;
    });
  }, []);

  const setOpenGroup = useCallback(
    (groupId: number | null) => {
      openGroupRef.current = groupId;
      if (groupId !== null) clearDot(groupId);
    },
    [clearDot],
  );

  const reloadGroups = useCallback(() => {
    api<ListAnonGroupsResponse>('GET', '/api/anon-groups')
      .then((r) => {
        setGroups(r.items);
        setGroupsError(false);
      })
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) setGroupsError(true);
      });
  }, []);

  const reloadInvites = useCallback(() => {
    api<ListMyAnonInvitesResponse>('GET', '/api/anon-invites')
      .then((r) => setInvites(r.items))
      .catch(() => {});
  }, []);

  const removeInvite = useCallback((id: number) => {
    setInvites((list) => list?.filter((i) => i.id !== id) ?? list);
  }, []);

  const removeGroup = useCallback(
    (id: number) => {
      setGroups((list) => list?.filter((g) => g.id !== id) ?? list);
      clearDot(id);
    },
    [clearDot],
  );

  useEffect(() => {
    reloadGroups();
    reloadInvites();
  }, [reloadGroups, reloadInvites]);

  useEffect(() => {
    if (!socket) return;
    const onConnect = () => {
      reloadGroups();
      reloadInvites();
    };
    const onInvite = (p: AnonInviteNewPayload) => {
      if (p.kind === 'invite') reloadInvites();
    };
    const onMembers = (p: AnonMemberChangedPayload) => {
      if (!groupsRef.current?.some((g) => g.id === p.groupId)) reloadGroups();
    };
    const onDissolved = (p: AnonGroupDissolvedPayload) => {
      setGroups((list) => list?.filter((g) => g.id !== p.groupId) ?? list);
      clearDot(p.groupId);
      showToast('I-AD06-02', { 'tên nhóm': p.groupName });
    };
    const onRemoved = (p: AnonRemovedPayload) => {
      removeGroup(p.groupId);
      if (p.reason === 'removed') showToast('I-NH03');
    };
    const onOwnerGranted = (_p: AnonOwnerGrantedPayload) => {
      showToast('I-AD06-01');
      reloadGroups();
    };
    const onMessage = ({ groupId, message }: AnonMessageNewPayload) => {
      if (message.type !== 'text' || message.mine || openGroupRef.current === groupId) return;
      setNewMessageGroups((cur) => (cur.has(groupId) ? cur : new Set(cur).add(groupId)));
    };
    socket.on('connect', onConnect);
    socket.on('anon:invite_new', onInvite);
    socket.on('anon:member_changed', onMembers);
    socket.on('anon:group_dissolved', onDissolved);
    socket.on('anon:message_new', onMessage);
    socket.on('anon:removed', onRemoved);
    socket.on('anon:owner_granted', onOwnerGranted);
    return () => {
      socket.off('anon:removed', onRemoved);
      socket.off('anon:owner_granted', onOwnerGranted);
      socket.off('connect', onConnect);
      socket.off('anon:invite_new', onInvite);
      socket.off('anon:member_changed', onMembers);
      socket.off('anon:group_dissolved', onDissolved);
      socket.off('anon:message_new', onMessage);
    };
  }, [socket, reloadGroups, reloadInvites, showToast, clearDot, removeGroup]);

  const value = useMemo<AnonApi>(
    () => ({
      groups,
      invites,
      groupsError,
      reloadGroups,
      reloadInvites,
      removeInvite,
      removeGroup,
      newMessageGroups,
      setOpenGroup,
    }),
    [groups, invites, groupsError, reloadGroups, reloadInvites, removeInvite, removeGroup, newMessageGroups, setOpenGroup],
  );
  return <AnonContext.Provider value={value}>{children}</AnonContext.Provider>;
}

export function useAnon(): AnonApi {
  const ctx = useContext(AnonContext);
  if (!ctx) throw new Error('useAnon phải nằm trong AnonProvider');
  return ctx;
}
