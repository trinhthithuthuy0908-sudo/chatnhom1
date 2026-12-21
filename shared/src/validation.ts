/**
 * Quy tắc kiểm tra dữ liệu dùng chung cho giao diện và máy chủ (LLD mục 3.3; FRS UI-02, UI-03).
 * Thứ tự cố định: chuẩn hóa → kiểm tra → lưu. Máy chủ LUÔN chạy lại các quy tắc này.
 * Thông điệp lỗi của zod ở đây là messageKey trong danh mục FRS mục 3.6.
 */
import { z, type ZodError } from 'zod';
import { isMessageKey, type MessageKey } from './messages';

// ---------- Hàm tiện ích Unicode ----------

/** Chuẩn hóa Unicode NFC (SRS GR-04). */
export const nfc = (s: string): string => s.normalize('NFC');

/** Đếm theo code point, KHÔNG dùng s.length (LLD 3.3 – lưu ý kỹ thuật bắt buộc). */
export const cpLength = (s: string): number => [...s].length;

/** Khóa tìm kiếm không phân biệt hoa thường cho chữ tiếng Việt có dấu (cột display_name_search). */
export const toSearchKey = (s: string): string => nfc(s).toLocaleLowerCase('vi');

// ---------- Quy tắc từng trường ----------

export const USERNAME_RE = /^[a-z0-9._]{3,30}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const DISPLAY_NAME_MAX = 50;
export const SEARCH_MIN = 2;

/** username: đổi chữ thường, KHÔNG cắt khoảng trắng (có khoảng trắng là sai). */
export const normalizeUsername = (s: string): string => s.toLowerCase();

export function checkUsername(normalized: string): MessageKey | null {
  if (normalized.length === 0) return 'E-GEN-02';
  return USERNAME_RE.test(normalized) ? null : 'E-TK01-02';
}

/** Mật khẩu (TK-02): NFC; 8–128 code point; ≥ 1 chữ cái (kể cả có dấu) và ≥ 1 chữ số 0–9. */
export function checkPassword(normalized: string): MessageKey | null {
  if (normalized.length === 0) return 'E-GEN-02';
  const n = cpLength(normalized);
  if (n < PASSWORD_MIN || n > PASSWORD_MAX) return 'E-TK02-01';
  if (!/\p{L}/u.test(normalized) || !/[0-9]/.test(normalized)) return 'E-TK02-01';
  return null;
}

/** Tên hiển thị: NFC, bỏ khoảng trắng hai đầu. */
export const normalizeDisplayName = (s: string): string => nfc(s).trim();

export function checkDisplayName(normalized: string): MessageKey | null {
  const n = cpLength(normalized);
  return n >= 1 && n <= DISPLAY_NAME_MAX ? null : 'E-TK01-03';
}

/** Từ khóa tìm: NFC, bỏ khoảng trắng hai đầu, chữ thường theo tiếng Việt. */
export const normalizeSearchQuery = (s: string): string => toSearchKey(s.trim());

export const isSearchQueryLongEnough = (normalized: string): boolean =>
  cpLength(normalized) >= SEARCH_MIN;

/** Thoát ký tự đặc biệt của LIKE; dùng kèm `ESCAPE '\'`. */
export const escapeLike = (s: string): string => s.replace(/[\\%_]/g, (c) => `\\${c}`);

// ---------- Lược đồ zod cho từng API ----------

/** Chuỗi bắt buộc; thiếu hoặc sai kiểu thì báo `missingKey` (zod 4: tham số `error`). */
const str = (missingKey: MessageKey) => z.string({ error: missingKey });

const issue = (ctx: z.RefinementCtx, key: MessageKey | null) => {
  if (key) ctx.addIssue({ code: 'custom', message: key });
};

export const usernameField = str('E-GEN-02')
  .transform(normalizeUsername)
  .superRefine((v, ctx) => issue(ctx, checkUsername(v)));

export const passwordField = str('E-GEN-02')
  .transform(nfc)
  .superRefine((v, ctx) => issue(ctx, checkPassword(v)));

export const displayNameField = str('E-TK01-03')
  .transform(normalizeDisplayName)
  .superRefine((v, ctx) => issue(ctx, checkDisplayName(v)));

/** A1 – đăng ký. Trường lạ (ví dụ userId) bị loại bỏ (LLD C-08). */
export const registerSchema = z.object({
  username: usernameField,
  password: passwordField,
  displayName: displayNameField,
});
export type RegisterInput = z.input<typeof registerSchema>;

/** A2 – đăng nhập: chỉ kiểm tra có nhập; không kiểm tra định dạng mật khẩu (FRS SCR-02). */
export const loginSchema = z.object({
  username: str('E-TK03-03')
    .transform(normalizeUsername)
    .refine((v) => v.length > 0, 'E-TK03-03'),
  password: str('E-TK03-03')
    .transform(nfc)
    .refine((v) => v.length > 0, 'E-TK03-03'),
});
export type LoginInput = z.input<typeof loginSchema>;

/** A5 – sửa tên hiển thị. */
export const updateProfileSchema = z.object({ displayName: displayNameField });

/** A6 – đổi mật khẩu. */
export const changePasswordSchema = z.object({
  oldPassword: str('E-GEN-02')
    .transform(nfc)
    .refine((v) => v.length > 0, 'E-GEN-02'),
  newPassword: passwordField,
});
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

// ---------- VS-2: chat 1-1 (LLD 3.3) ----------

export const MESSAGE_MAX = 5000;

/** Nội dung tin: CHỈ chuẩn hóa NFC, giữ nguyên khoảng trắng và xuống dòng. */
export const normalizeMessageContent = (s: string): string => nfc(s);

/**
 * Kiểm tra nội dung tin đã chuẩn hóa (SRS CH-02 R3, R4):
 * rỗng / chỉ khoảng trắng hoặc xuống dòng / có \u0000 → MESSAGE_EMPTY hoặc VALIDATION_ERROR;
 * > 5.000 code point → MESSAGE_TOO_LONG.
 */
export function checkMessageContent(
  normalized: string,
): 'MESSAGE_EMPTY' | 'MESSAGE_TOO_LONG' | 'VALIDATION_ERROR' | null {
  if (normalized.trim().length === 0) return 'MESSAGE_EMPTY';
  if (cpLength(normalized) > MESSAGE_MAX) return 'MESSAGE_TOO_LONG';
  if (normalized.includes('\u0000')) return 'VALIDATION_ERROR';
  return null;
}

const positiveInt = z.number().int().positive();
/** Tham số đường dẫn / query: chuỗi chữ số → số nguyên dương */
export const idParam = z
  .string()
  .regex(/^[1-9][0-9]{0,15}$/)
  .transform(Number)
  .pipe(z.number().int().positive().max(Number.MAX_SAFE_INTEGER));

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Payload `message:send`. KHÔNG có senderId: trường lạ bị loại bỏ (zod strip – LLD C-08, 3.6.2).
 * Lỗi nội dung được trả riêng bằng checkMessageContent để ra đúng mã MESSAGE_EMPTY / MESSAGE_TOO_LONG.
 */
export const sendMessageSchema = z.object({
  conversationId: positiveInt,
  content: z.string().transform(normalizeMessageContent),
  clientMessageId: z.string().regex(UUID_V4_RE),
});
export type SendMessageInput = z.input<typeof sendMessageSchema>;

/** A8 – mở/tạo hội thoại 1-1 */
export const openDirectSchema = z.object({ userId: positiveInt });

/** A11 – query phân trang theo con trỏ: limit 1–50 (mặc định 50); không gửi cả before lẫn after */
export const listMessagesQuerySchema = z
  .object({
    before: idParam.optional(),
    after: idParam.optional(),
    limit: z
      .string()
      .regex(/^[0-9]{1,3}$/)
      .transform(Number)
      .pipe(z.number().int().min(1).max(50))
      .optional(),
  })
  .refine((q) => !(q.before !== undefined && q.after !== undefined), { message: 'E-GEN-02' });

/** A12 – đánh dấu đã đọc */
export const markReadSchema = z.object({ lastReadMessageId: positiveInt });

// ---------- VS-3: nhóm (LLD 3.3) ----------

export const GROUP_NAME_MAX = 100;
export const GROUP_MIN_OTHER_MEMBERS = 2;

/** Tên nhóm: NFC, bỏ khoảng trắng hai đầu, 1–100 ký tự (SRS NH-01 R4). */
export const normalizeGroupName = (s: string): string => nfc(s).trim();

export function checkGroupName(normalized: string): MessageKey | null {
  const n = cpLength(normalized);
  return n >= 1 && n <= GROUP_NAME_MAX ? null : 'E-NH01-01';
}

export const groupNameField = str('E-NH01-01')
  .transform(normalizeGroupName)
  .superRefine((v, ctx) => issue(ctx, checkGroupName(v)));

/**
 * A13 – tạo nhóm. Chỉ kiểm tra kiểu ở đây; quy tắc "bỏ trùng, không có chính mình, còn ≥ 2 người"
 * cần biết người tạo nên nằm ở máy chủ (groups.service) và ở giao diện (SC-06).
 */
export const createGroupSchema = z.object({
  name: groupNameField,
  memberIds: z.array(positiveInt).max(1000),
});
export type CreateGroupInput = z.input<typeof createGroupSchema>;

/** A14 – đổi tên nhóm */
export const renameGroupSchema = z.object({ name: groupNameField });

/** A15 – thêm MỘT thành viên mỗi yêu cầu */
export const addMemberSchema = z.object({ userId: positiveInt });

/** Gom lỗi zod thành { tênTrường: messageKey } – mỗi trường lấy lỗi đầu tiên. */
export function fieldErrors(error: ZodError): Record<string, MessageKey> {
  const out: Record<string, MessageKey> = {};
  for (const i of error.issues) {
    const field = String(i.path[0] ?? '_');
    if (out[field]) continue;
    out[field] = isMessageKey(i.message) ? i.message : 'E-GEN-02';
  }
  return out;
}
