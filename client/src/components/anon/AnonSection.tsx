/**
 * SCR-10 / SC-10 – mục "Nhóm ẩn danh" và nút "Lời mời" trên màn hình chính (FRS-AD-01, FRS-AD-02).
 * - Danh sách: biểu tượng mặt nạ + tên nhóm, xếp theo tên (máy chủ đã xếp); không có trích đoạn, không có số.
 *   Trống → I-AD01-01.
 * - "Lời mời (n)": n = số lời mời đang chờ MÌNH đồng ý, còn hạn; cập nhật realtime.
 * - "+ Tạo nhóm ẩn danh" → SCR-11. Tạo xong hoặc đồng ý lời mời → hộp I-AD03-01 → SCR-13.
 * - Chấm "có tin mới" (R-AD-23): trên tiêu đề mục khi có ít nhất một nhóm có chấm, và trên từng dòng nhóm.
 *   Không có số, không cộng vào TB-01. Nhãn ẩn "Có tin mới" (10-ui-ux 3.16.6).
 */
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { MESSAGES, type AnonJoinedResponse } from '@chat/shared';
import { useAnon } from '../../state/anon';
import { AnonInvitesDialog } from './AnonInvitesDialog';
import { CreateAnonGroupDialog } from './CreateAnonGroupDialog';
import { JoinedDialog } from './JoinedDialog';

export function AnonSection() {
  const { groups, invites, groupsError, reloadGroups, newMessageGroups } = useAnon();
  const anyNew = groups?.some((g) => newMessageGroups.has(g.id)) ?? false;
  const [creating, setCreating] = useState(false);
  const [viewingInvites, setViewingInvites] = useState(false);
  const [joined, setJoined] = useState<AnonJoinedResponse | null>(null);
  const count = invites?.length ?? 0;

  return (
    <section className="anon-section" aria-labelledby="anon-section-title">
      <div className="anon-head">
        <h2 id="anon-section-title">
          Nhóm ẩn danh
          {anyNew && <NewDot />}
        </h2>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setViewingInvites(true)}
          aria-label={count > 0 ? `Lời mời, ${count} lời mời đang chờ` : 'Lời mời'}
        >
          {count > 0 ? `Lời mời (${count})` : 'Lời mời'}
        </button>
      </div>
      {groupsError && !groups && (
        <p className="hint error-text">
          {MESSAGES['E-GEN-01']}{' '}
          <button type="button" className="btn btn-ghost" onClick={reloadGroups}>
            Thử lại
          </button>
        </p>
      )}
      {groups && groups.length === 0 && <p className="hint">{MESSAGES['I-AD01-01']}</p>}
      {groups && groups.length > 0 && (
        <ul className="conv-list" aria-label="Danh sách nhóm ẩn danh">
          {groups.map((g) => (
            <li key={g.id}>
              <NavLink to={`/a/${g.id}`} className={({ isActive }) => `conv-row anon-row${isActive ? ' active' : ''}`}>
                <span className="anon-mask" aria-hidden="true">
                  🎭
                </span>
                <span className="conv-name">{g.name}</span>
                {newMessageGroups.has(g.id) && <NewDot />}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
      <div className="sidebar-actions">
        <button type="button" className="btn btn-ghost" onClick={() => setCreating(true)}>
          + Tạo nhóm ẩn danh
        </button>
      </div>

      {creating && (
        <CreateAnonGroupDialog
          onClose={() => setCreating(false)}
          onCreated={(r) => {
            setCreating(false);
            reloadGroups();
            setJoined(r);
          }}
        />
      )}
      {viewingInvites && (
        <AnonInvitesDialog
          onClose={() => setViewingInvites(false)}
          onJoined={(r) => {
            setViewingInvites(false);
            setJoined(r);
          }}
        />
      )}
      {joined && <JoinedDialog joined={joined} onClose={() => setJoined(null)} />}
    </section>
  );
}

/** Chấm "có tin mới" (R-AD-23): không có số; nhãn ẩn cho trình đọc màn hình */
function NewDot() {
  return (
    <span className="anon-dot" role="img" aria-label="Có tin mới" title="Có tin mới" />
  );
}
