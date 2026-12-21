/**
 * Hộp thông báo I-AD03-01 (R-AD-12a): báo ngay biệt danh cho CHÍNH người vừa tạo nhóm / vừa đồng ý lời mời.
 * Không lưu thành tin trong nhóm. Bấm "Vào nhóm" (hoặc Esc) → mở SCR-13 của nhóm.
 */
import { useNavigate } from 'react-router-dom';
import { aliasLabel, formatMessage, type AnonJoinedResponse } from '@chat/shared';
import { Dialog } from '../Dialog';

export function JoinedDialog({ joined, onClose }: { joined: AnonJoinedResponse; onClose: () => void }) {
  const navigate = useNavigate();
  const enter = () => {
    onClose();
    navigate(`/a/${joined.groupId}`);
  };
  return (
    <Dialog title="Biệt danh của bạn" onClose={enter}>
      <p className="joined-text">
        {formatMessage('I-AD03-01', { 'tên nhóm': joined.groupName, 'biệt danh': aliasLabel(joined.myAlias) })}
      </p>
      <div className="dialog-actions">
        <button type="button" className="btn btn-primary" onClick={enter}>
          Vào nhóm
        </button>
      </div>
    </Dialog>
  );
}
