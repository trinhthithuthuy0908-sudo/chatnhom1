import type { MessageKey } from './messages';

/**
 * Mã lỗi máy → mã HTTP và messageKey (LLD mục 3.4.3).
 * VS-1: mã của TK-01 đến TK-06 và lỗi chung. VS-2: mã của CH-01, CH-02, CH-03, TB-01.
 * VS-3: mã của NH-01, NH-03. AD: 8 mã ANON_* (LLD 3.14.6).
 */
export const ERROR_CODES = {
  VALIDATION_ERROR: { status: 400, messageKey: null },
  USERNAME_TAKEN: { status: 409, messageKey: 'E-TK01-01' },
  INVALID_CREDENTIALS: { status: 401, messageKey: 'E-TK03-01' },
  SESSION_INVALID: { status: 401, messageKey: 'E-TK03-02' },
  WRONG_OLD_PASSWORD: { status: 400, messageKey: 'E-TK04-01' },
  SEARCH_TOO_SHORT: { status: 400, messageKey: 'I-TK06-2' },
  SELF_CONVERSATION: { status: 400, messageKey: 'E-CH01-01' },
  USER_NOT_FOUND: { status: 404, messageKey: 'E-CH02-03' },
  /** Dùng chung cho hội thoại không tồn tại và người không phải thành viên (SRS GR-03; LLD C-06) */
  CONVERSATION_NOT_FOUND: { status: 404, messageKey: 'E-CH02-03' },
  /** Chỉ trả qua ack của message:send (không phải HTTP) */
  MESSAGE_TOO_LONG: { status: 400, messageKey: 'E-CH02-01' },
  MESSAGE_EMPTY: { status: 400, messageKey: null },
  INVALID_READ_CURSOR: { status: 400, messageKey: null },
  GROUP_NAME_INVALID: { status: 400, messageKey: 'E-NH01-01' },
  GROUP_MIN_MEMBERS: { status: 400, messageKey: 'E-NH01-02' },
  /** 400 ở A13; 404 ở A15, A16 (LLD 3.4.3) – A13 ghi đè status khi tạo lỗi */
  MEMBER_NOT_FOUND: { status: 404, messageKey: 'E-GEN-03' },
  NOT_A_GROUP: { status: 400, messageKey: 'E-NH03-01' },
  /** Chỉ dùng SAU khi đã xác nhận là thành viên – người ngoài luôn nhận 404 (LLD 3.6.1) */
  NOT_GROUP_OWNER: { status: 403, messageKey: 'E-NH03-01' },
  ALREADY_MEMBER: { status: 409, messageKey: 'E-NH03-02' },
  CANNOT_REMOVE_OWNER: { status: 400, messageKey: 'E-NH03-01' },
  OWNER_CANNOT_LEAVE: { status: 403, messageKey: 'E-NH03-03' },
  ORIGIN_NOT_ALLOWED: { status: 0, messageKey: 'E-GEN-01' },
  NOT_FOUND: { status: 404, messageKey: null },
  INTERNAL_ERROR: { status: 500, messageKey: 'E-GEN-01' },
  // ---------- AD – Nhóm chat ẩn danh (LLD 3.14.6) ----------
  /** B9 – chỉ trưởng nhóm nhận (thành viên thường luôn nhận 202 – R-AD-06a) */
  ANON_ALREADY_MEMBER: { status: 409, messageKey: 'E-AD02-01' },
  ANON_INVITE_PENDING: { status: 409, messageKey: 'E-AD02-02' },
  ANON_GROUP_FULL: { status: 409, messageKey: 'E-AD02-03' },
  ANON_RATE_LIMITED: { status: 429, messageKey: 'E-AD04-01' },
  ANON_MESSAGE_TOO_LONG: { status: 400, messageKey: 'E-AD04-02' },
  /** Chỉ dùng SAU khi đã xác nhận là thành viên – người ngoài luôn nhận 404 (GR-AD-01, GR-AD-02) */
  ANON_NOT_OWNER: { status: 403, messageKey: 'E-AD05-01' },
  ANON_OWNER_MUST_TRANSFER: { status: 403, messageKey: 'E-AD06-01' },
  ANON_TRANSFER_TARGET_INVALID: { status: 400, messageKey: 'E-AD06-02' },
} as const satisfies Record<string, { status: number; messageKey: MessageKey | null }>;

export type ErrorCode = keyof typeof ERROR_CODES;

/** Khuôn lỗi duy nhất của API (LLD C-05). */
export type ApiErrorBody = {
  error: {
    code: ErrorCode;
    messageKey: MessageKey | null;
    message: string;
    fields?: Record<string, MessageKey>;
  };
};
