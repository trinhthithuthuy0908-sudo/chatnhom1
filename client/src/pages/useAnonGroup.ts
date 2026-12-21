/**
 * Tải và theo dõi thông tin một nhóm ẩn danh (B3) cho SC-13, SC-14.
 * - 404 (không còn là thành viên, nhóm không tồn tại – GR-AD-01) → hiện E-CH02-03, về SC-03.
 * - `anon:member_changed`: cập nhật danh sách biệt danh và số thành viên.
 * - `anon:invite_new` (kind 'approval'): cập nhật số yêu cầu chờ duyệt của trưởng nhóm.
 * - `anon:group_dissolved`: về SC-03 (thông báo I-AD06-02 do AnonProvider hiện – ST-AD-08).
 * - `anon:removed` (bị xóa hoặc đã rời ở tab khác): về SC-03 (I-NH03 do AnonProvider hiện – ST-AD-07).
 * - `anon:owner_granted`: tải lại B3 → các nút của trưởng nhóm hiện ra ngay (ST-AD-09).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  AnonGroupDetail,
  AnonGroupDissolvedPayload,
  AnonInviteNewPayload,
  AnonMemberChangedPayload,
  AnonOwnerGrantedPayload,
  AnonRemovedPayload,
} from '@chat/shared';
import { api, ApiError, errorMessage } from '../api/http';
import { useAuth } from '../state/auth';
import { useToast } from '../state/toast';

export function useAnonGroup(groupId: number) {
  const { socket } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<AnonGroupDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Giữ hàm show qua ref để việc tải B3 không phụ thuộc danh tính của nó (tránh tải lại vòng lặp)
  const showRef = useRef(show);
  showRef.current = show;
  const notFound = useCallback(() => {
    showRef.current('E-CH02-03');
    navigate('/', { replace: true });
  }, [navigate]);

  const load = useCallback(() => {
    api<AnonGroupDetail>('GET', `/api/anon-groups/${groupId}`)
      .then((d) => {
        setDetail(d);
        setError(null);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) return notFound();
        if (!(e instanceof ApiError && e.status === 401)) setError(errorMessage(e));
      });
  }, [groupId, notFound]);

  useEffect(() => {
    setDetail(null);
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onMembers = (p: AnonMemberChangedPayload) => {
      if (p.groupId !== groupId) return;
      setDetail((d) => (d ? { ...d, aliases: p.aliases, group: { ...d.group, memberCount: p.memberCount } } : d));
    };
    const onInvite = (p: AnonInviteNewPayload) => {
      if (p.kind === 'approval' && p.groupId === groupId) {
        setDetail((d) => (d && d.myRole === 'owner' ? { ...d, pendingCount: p.pendingCount } : d));
      }
    };
    const onDissolved = (p: AnonGroupDissolvedPayload) => {
      if (p.groupId === groupId) navigate('/', { replace: true });
    };
    const onRemoved = (p: AnonRemovedPayload) => {
      if (p.groupId === groupId) navigate('/', { replace: true });
    };
    const onOwnerGranted = (p: AnonOwnerGrantedPayload) => {
      if (p.groupId === groupId) load();
    };
    socket.on('connect', load);
    socket.on('anon:removed', onRemoved);
    socket.on('anon:owner_granted', onOwnerGranted);
    socket.on('anon:member_changed', onMembers);
    socket.on('anon:invite_new', onInvite);
    socket.on('anon:group_dissolved', onDissolved);
    return () => {
      socket.off('connect', load);
      socket.off('anon:removed', onRemoved);
      socket.off('anon:owner_granted', onOwnerGranted);
      socket.off('anon:member_changed', onMembers);
      socket.off('anon:invite_new', onInvite);
      socket.off('anon:group_dissolved', onDissolved);
    };
  }, [socket, groupId, load, navigate]);

  return { detail, setDetail, error, notFound, reload: load };
}
