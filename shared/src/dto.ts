/** Kiểu dữ liệu API và sự kiện dùng chung (LLD mục 3.4.2, 3.5). VS-1: tài khoản. VS-2: chat 1-1, chưa đọc. */

export type UserPublic = { id: number; username: string; displayName: string };

export type SessionInfo = { expiresAt: string };

/** A1 – 201 */
export type RegisterResponse = { user: UserPublic };
/** A2 – 200; A4 – 200 */
export type MeResponse = { user: UserPublic; session: SessionInfo };
/** A5 – 200 */
export type UpdateProfileResponse = { user: UserPublic };
/** A7 – 200 */
export type SearchUsersResponse = { items: UserPublic[] };

/** Sự kiện Socket.IO `session:ended` (LLD 3.5.2) */
export type SessionEndedPayload = { reason: 'logout' | 'expired' };

/** Dữ liệu đính kèm lỗi bắt tay Socket.IO (`connect_error`) */
export type SocketErrorData = { code: 'SESSION_INVALID' | 'ORIGIN_NOT_ALLOWED' };

/** Số tối đa kết quả tìm người dùng (SRS TK-06 R3) */
export const SEARCH_LIMIT = 20;

// ---------- VS-2: chat 1-1 (CH-01, CH-02, CH-03, CH-06) và số chưa đọc (TB-01) ----------

/** Tin nhắn (LLD 3.4.2). VS-2 chỉ tạo tin 'text'; 'system' thuộc lát cắt nhóm. */
export type MessageDTO = {
  id: number;
  conversationId: number;
  type: 'text' | 'system';
  /** null với tin hệ thống; tên HIỆN TẠI của người gửi (SRS TK-05 R4) */
  sender: UserPublic | null;
  content: string;
  systemEvent: 'member_added' | 'member_removed' | 'member_left' | 'group_renamed' | null;
  /** Chỉ có trong tin của chính người đang xem */
  clientMessageId: string | null;
  /** Giờ máy chủ, ISO-8601 UTC */
  createdAt: string;
};

export type LastMessage = Pick<MessageDTO, 'id' | 'type' | 'sender' | 'createdAt'> & { preview: string };

export type ConversationSummary = {
  id: number;
  type: 'direct' | 'group';
  /** Tên nhóm; null với hội thoại 1-1 */
  name: string | null;
  /** Người kia trong hội thoại 1-1; null với nhóm */
  peer: UserPublic | null;
  memberCount: number;
  myRole: 'owner' | 'member';
  lastMessage: LastMessage | null;
  lastMessageAt: string | null;
  createdAt: string;
  /** 0..100; giao diện hiện "99+" khi > 99 */
  unread: number;
};

export type ConversationMember = { user: UserPublic; role: 'owner' | 'member' };

/** A8 – 201 (created: true) / 200 (created: false) */
export type OpenDirectResponse = { conversation: ConversationSummary; created: boolean };
/** A9 – 200 */
export type ListConversationsResponse = { items: ConversationSummary[]; totalUnread: number };
/** A10 – 200 */
export type ConversationDetailResponse = { conversation: ConversationSummary; members: ConversationMember[] };
/** A11 – 200; items luôn xếp tăng dần theo id (cũ → mới) */
export type MessagePage = { items: MessageDTO[]; hasMore: boolean; nextBefore: number | null };
/** A12 – 200 */
export type MarkReadResponse = { conversationId: number; unread: number; totalUnread: number };

/** Sự kiện `message:new` (máy chủ → trình duyệt) */
export type MessageNewPayload = { message: MessageDTO };
/** Sự kiện `unread:update` (máy chủ → trình duyệt) */
export type UnreadUpdatePayload = { conversationId: number; unread: number; totalUnread: number };

/** Ack của `message:send` (LLD 3.5.2) */
export type SendAck =
  | { ok: true; message: MessageDTO; duplicate: boolean }
  | {
      ok: false;
      error: {
        code:
          | 'VALIDATION_ERROR'
          | 'MESSAGE_EMPTY'
          | 'MESSAGE_TOO_LONG'
          | 'CONVERSATION_NOT_FOUND'
          | 'SESSION_INVALID'
          | 'INTERNAL_ERROR';
        messageKey: string | null;
      };
    };

// ---------- VS-3: nhóm (NH-01, NH-03, NH-04) ----------

/** A13 – 201; A14 – 200 */
export type GroupConversationResponse = { conversation: ConversationSummary };
/** A15 – 201 */
export type AddMemberResponse = { member: ConversationMember };

/** `conversation:updated`: nhóm mới, được thêm vào nhóm, đổi tên (bản tóm tắt theo góc nhìn người nhận) */
export type ConversationUpdatedPayload = { conversation: ConversationSummary };
/** `member:changed`: danh sách thành viên hiện tại */
export type MemberChangedPayload = { conversationId: number; members: ConversationMember[] };
/** `conversation:removed`: chỉ gửi cho người bị xóa / người rời; KHÔNG kèm nội dung tin nào */
export type ConversationRemovedPayload = { conversationId: number; reason: 'removed' | 'left' };

/** Số tin mỗi lần tải lịch sử (PDF CH-03) */
export const MESSAGE_PAGE_SIZE = 50;
/** Số chưa đọc tối đa đếm cho mỗi hội thoại (ERD 3.6, Q4) */
export const UNREAD_CAP = 100;
/** Độ dài trích đoạn tin cuối trong danh sách hội thoại (LLD A9) */
export const PREVIEW_LENGTH = 200;

/** Đường dẫn Socket.IO, dùng chung cho máy chủ và trình duyệt (LLD 3.5.1 bản 0.3; HLD ADR-03 (7)) */
export const SOCKET_PATH = '/api/socket.io';
