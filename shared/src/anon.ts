/**
 * AD – Nhóm chat ẩn danh: phần dùng chung cho giao diện và máy chủ (LLD 3.14.2 đến 3.14.5).
 * Có: hằng số, danh sách quả, biệt danh, lược đồ zod và kiểu dữ liệu của AD-01, AD-02, AD-03, AD-04
 * (tin nhắn, tự xóa) và giải tán (AD-06, R-AD-29b). Kiểu của xóa tin/thành viên (AD-05), rời nhóm và
 * chuyển quyền (AD-06) sẽ thêm ở giai đoạn sau.
 */
import { z } from 'zod';
import { cpLength, groupNameField, idParam, nfc } from './validation';

// ---------- Hằng số (LLD 3.14.2) ----------

/** R-AD-09: tính cả lời mời `pending_invitee` còn hạn */
export const ANON_MAX_MEMBERS = 50;
/** R-AD-10 */
export const ANON_INVITE_TTL_DAYS = 7;
/** R-AD-17: 15 phút */
export const ANON_MESSAGE_TTL_SECONDS_DEFAULT = 900;
/** R-AD-01 */
export const ANON_GROUP_NAME_MAX = 100;
/** R-AD-16 */
export const ANON_MESSAGE_MAX_LENGTH = 2000;
/** ERD 3.11.4 */
export const ANON_SYSTEM_MESSAGE_MAX_LENGTH = 200;
/** R-AD-21 */
export const ANON_RATE_LIMIT_COUNT = 10;
export const ANON_RATE_LIMIT_WINDOW_SECONDS = 60;
/** R-AD-16a */
export const ANON_PAGE_SIZE = 50;
/** R-AD-19b – chỉ máy chủ dùng */
export const ANON_PURGE_INTERVAL_MS = 30000;
/** ERD 3.11.4 */
export const ANON_ALIAS_CODE_MAX = 40;

// ---------- Danh sách quả (LLD 3.14.2, 63 mục – R-AD-11) ----------

export type Fruit = { code: string; name: string; emoji: string | null };

/** `emoji: null`: không có emoji riêng, giao diện hiện chữ cái đầu trên nền màu theo mã (R-AD-11). */
export const FRUIT_ALIASES: readonly Fruit[] = [
  { code: 'xoai', name: 'Xoài', emoji: '🥭' },
  { code: 'chuoi', name: 'Chuối', emoji: '🍌' },
  { code: 'dua-hau', name: 'Dưa hấu', emoji: '🍉' },
  { code: 'dua', name: 'Dứa', emoji: '🍍' },
  { code: 'nho', name: 'Nho', emoji: '🍇' },
  { code: 'cam', name: 'Cam', emoji: '🍊' },
  { code: 'chanh', name: 'Chanh', emoji: '🍋' },
  { code: 'tao', name: 'Táo', emoji: '🍎' },
  { code: 'le', name: 'Lê', emoji: '🍐' },
  { code: 'dao', name: 'Đào', emoji: '🍑' },
  { code: 'dau-tay', name: 'Dâu tây', emoji: '🍓' },
  { code: 'kiwi', name: 'Kiwi', emoji: '🥝' },
  { code: 'dua-luoi', name: 'Dưa lưới', emoji: '🍈' },
  { code: 'anh-dao', name: 'Anh đào', emoji: '🍒' },
  { code: 'dua-xiem', name: 'Dừa', emoji: '🥥' },
  { code: 'bo', name: 'Bơ', emoji: '🥑' },
  { code: 'viet-quat', name: 'Việt quất', emoji: '🫐' },
  { code: 'tao-xanh', name: 'Táo xanh', emoji: '🍏' },
  { code: 'thanh-long', name: 'Thanh long', emoji: null },
  { code: 'sau-rieng', name: 'Sầu riêng', emoji: null },
  { code: 'mang-cut', name: 'Măng cụt', emoji: null },
  { code: 'chom-chom', name: 'Chôm chôm', emoji: null },
  { code: 'vai', name: 'Vải', emoji: null },
  { code: 'nhan', name: 'Nhãn', emoji: null },
  { code: 'buoi', name: 'Bưởi', emoji: null },
  { code: 'oi', name: 'Ổi', emoji: null },
  { code: 'mit', name: 'Mít', emoji: null },
  { code: 'na', name: 'Na', emoji: null },
  { code: 'khe', name: 'Khế', emoji: null },
  { code: 'vu-sua', name: 'Vú sữa', emoji: null },
  { code: 'hong-xiem', name: 'Hồng xiêm', emoji: null },
  { code: 'man', name: 'Mận', emoji: null },
  { code: 'du-du', name: 'Đu đủ', emoji: null },
  { code: 'luu', name: 'Lựu', emoji: null },
  { code: 'me', name: 'Me', emoji: null },
  { code: 'sau', name: 'Sấu', emoji: null },
  { code: 'coc', name: 'Cóc', emoji: null },
  { code: 'chanh-day', name: 'Chanh dây', emoji: null },
  { code: 'quyt', name: 'Quýt', emoji: null },
  { code: 'hong', name: 'Hồng', emoji: null },
  { code: 'tao-meo', name: 'Táo mèo', emoji: null },
  { code: 'dau-tam', name: 'Dâu tằm', emoji: null },
  { code: 'roi', name: 'Roi', emoji: null },
  { code: 'bon-bon', name: 'Bòn bon', emoji: null },
  { code: 'mang-cau', name: 'Mãng cầu', emoji: null },
  { code: 'thanh-tra', name: 'Thanh trà', emoji: null },
  { code: 'chay', name: 'Chay', emoji: null },
  { code: 'dau-da', name: 'Dâu da', emoji: null },
  { code: 'sung', name: 'Sung', emoji: null },
  { code: 'tac', name: 'Tắc', emoji: null },
  { code: 'thi', name: 'Thị', emoji: null },
  { code: 'binh-bat', name: 'Bình bát', emoji: null },
  { code: 'dua-gang', name: 'Dưa gang', emoji: null },
  { code: 'dua-le', name: 'Dưa lê', emoji: null },
  { code: 'le-ki-ma', name: 'Lê ki ma', emoji: null },
  { code: 'cam-sanh', name: 'Cam sành', emoji: null },
  { code: 'so-ri', name: 'Sơ ri', emoji: null },
  { code: 'mo', name: 'Mơ', emoji: null },
  { code: 'bua', name: 'Bứa', emoji: null },
  { code: 'gac', name: 'Gấc', emoji: null },
  { code: 'ca-chua', name: 'Cà chua', emoji: '🍅' },
  { code: 'cha-la', name: 'Chà là', emoji: null },
  { code: 'o-liu', name: 'Ô liu', emoji: '🫒' },
];

// ---------- Biệt danh ----------

/** Biệt danh trả ra API: chỉ mã, tên, emoji (R-AD-14) */
export type AnonAlias = { code: string; name: string; emoji: string | null };

const FRUIT_BY_CODE = new Map(FRUIT_ALIASES.map((f) => [f.code, f]));
const NUMBERED_RE = /^(.+)-([0-9]+)$/;

/** Mã biệt danh có số (R-AD-11a): `<mã quả>-<số>`, ví dụ `xoai-2` */
export const numberedAliasCode = (code: string, n: number): string => `${code}-${n}`;

/**
 * Tra biệt danh từ mã. Mã có số (`xoai-2`) → tên "Xoài 2", giữ emoji của quả gốc (R-AD-11a).
 * Mã không có trong danh sách (không xảy ra trong dữ liệu hợp lệ) → hiện chính mã đó, không emoji.
 */
export function aliasFromCode(code: string, fruits: readonly Fruit[] = FRUIT_ALIASES): AnonAlias {
  const byCode = fruits === FRUIT_ALIASES ? FRUIT_BY_CODE : new Map(fruits.map((f) => [f.code, f]));
  const exact = byCode.get(code);
  if (exact) return { code, name: exact.name, emoji: exact.emoji };
  const m = NUMBERED_RE.exec(code);
  const base = m ? byCode.get(m[1]!) : undefined;
  if (m && base) return { code, name: `${base.name} ${m[2]}`, emoji: base.emoji };
  return { code, name: code, emoji: null };
}

/** Chuỗi hiển thị "{biệt danh}": emoji + dấu cách + tên; quả không có emoji thì chỉ có tên (FRS mục 3.8). */
export const aliasLabel = (a: Pick<AnonAlias, 'name' | 'emoji'>): string => (a.emoji ? `${a.emoji} ${a.name}` : a.name);

/** Xếp biệt danh theo tên quả, thứ tự chữ cái tiếng Việt (R-AD-14a) – KHÔNG theo thời điểm vào nhóm */
export const compareAliases = (a: AnonAlias, b: AnonAlias): number =>
  a.name.localeCompare(b.name, 'vi') || a.code.localeCompare(b.code);

/** Chỉ số màu nền cho ảnh chữ cái của quả không có emoji: băm mã quả, chia lấy dư (LLD 3.14.2) */
export function aliasColorIndex(code: string, colors = 5): number {
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h % colors;
}

/** "{thời gian tự xóa}" (FRS mục 3.6): 900 giây → "15 phút"; 60 giây → "1 phút"; số giây lẻ phút → "{n} giây" */
export const anonTtlLabel = (seconds: number): string =>
  seconds % 60 === 0 ? `${seconds / 60} phút` : `${seconds} giây`;

// ---------- Lược đồ zod (LLD 3.14.3) ----------

/** B1 – tạo nhóm: tên 1–100 ký tự sau NFC và bỏ khoảng trắng hai đầu (R-AD-01, cùng quy tắc NH-01) */
export const anonCreateGroupSchema = z.object({ name: groupNameField });
export type AnonCreateGroupInput = z.input<typeof anonCreateGroupSchema>;

/** B9 – mời / đề xuất: chỉ có mã người được chọn; người mời lấy từ phiên */
export const anonInviteBodySchema = z.object({ userId: z.number().int().positive() });

// ---------- AD-05, AD-06: xóa thành viên, chuyển quyền (LLD 3.14.3) ----------

/** Mã biệt danh: `a-z`, chữ số, `-`, dài 1–40 (ERD 3.11.4; gồm cả biệt danh có số như `xoai-2`) */
const aliasCodeField = z.string().regex(/^[a-z0-9-]{1,40}$/);

/** Tham số `:alias` của B14. Sai mẫu → máy chủ trả 404 CONVERSATION_NOT_FOUND (không lộ khác biệt – GR-AD-01) */
export const anonAliasParamSchema = aliasCodeField;

/** B15 – chuyển quyền cho một biệt danh; `leave` = true: trưởng nhóm cũ rời nhóm luôn (R-AD-29a, R-AD-31) */
export const anonTransferBodySchema = z.object({ alias: aliasCodeField, leave: z.boolean() });
export type AnonTransferInput = z.input<typeof anonTransferBodySchema>;

// ---------- AD-04: tin nhắn (LLD 3.14.3) ----------

/** R-AD-16: chuẩn hóa NFC rồi bỏ khoảng trắng hai đầu; giữ xuống dòng bên trong. Bản này được LƯU [TK]. */
export const normalizeAnonContent = (s: string): string => nfc(s).trim();

/**
 * R-AD-16 – kiểm tra nội dung ĐÃ chuẩn hóa, dùng chung cho giao diện và máy chủ:
 * rỗng → MESSAGE_EMPTY; > 2.000 code point → ANON_MESSAGE_TOO_LONG; có \u0000 → VALIDATION_ERROR (LLD 3.3).
 */
export function checkAnonMessageContent(
  normalized: string,
): 'MESSAGE_EMPTY' | 'ANON_MESSAGE_TOO_LONG' | 'VALIDATION_ERROR' | null {
  if (normalized.length === 0) return 'MESSAGE_EMPTY';
  if (cpLength(normalized) > ANON_MESSAGE_MAX_LENGTH) return 'ANON_MESSAGE_TOO_LONG';
  if (normalized.includes('\u0000')) return 'VALIDATION_ERROR';
  return null;
}

/** Nội dung tin: chuẩn hóa rồi kiểm tra; message của lỗi zod là mã lỗi máy ở checkAnonMessageContent */
export const anonMessageContentSchema = z
  .string()
  .transform(normalizeAnonContent)
  .superRefine((v, ctx) => {
    const code = checkAnonMessageContent(v);
    if (code) ctx.addIssue({ code: z.ZodIssueCode.custom, message: code });
  });

/** R-AD-21: mã chống trùng do trình duyệt tạo cho từng tin (thường là UUID) */
export const clientMsgIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

/** B6 – thân yêu cầu gửi tin. Người gửi lấy từ phiên; trường lạ bị loại bỏ (LLD C-08). Nội dung kiểm riêng. */
export const anonSendBodySchema = z.object({ content: z.string(), clientMsgId: clientMsgIdSchema });
/** `anon:send` – như B6, kèm mã nhóm */
export const anonSendSchema = anonSendBodySchema.extend({ groupId: z.number().int().positive() });
export type AnonSendInput = z.input<typeof anonSendSchema>;

/** B5 – `before` hoặc `after` (không gửi cả hai); không nhận `limit`: cố định 50 tin (R-AD-16a) */
export const anonMessagesQuerySchema = z
  .object({ before: idParam.optional(), after: idParam.optional() })
  .refine((q) => !(q.before !== undefined && q.after !== undefined), { message: 'E-GEN-02' });

// ---------- Kiểu dữ liệu API (LLD 3.14.4) – KHÔNG có danh tính của người khác (R-AD-14) ----------

export type AnonRole = 'owner' | 'member';
export type AnonInviteStatus =
  | 'pending_owner'
  | 'pending_invitee'
  | 'accepted'
  | 'declined'
  | 'rejected'
  | 'cancelled'
  | 'expired';

/** Một dòng trong mục "Nhóm ẩn danh" (B2) */
export type AnonGroupSummary = { id: number; name: string; myRole: AnonRole; myAlias: AnonAlias };

/** B3 */
export type AnonGroupDetail = {
  group: { id: number; name: string; memberCount: number; maxMembers: number };
  myRole: AnonRole;
  myAlias: AnonAlias;
  /** Mọi thành viên hiện tại, xếp theo tên quả (R-AD-14a); không có vai trò (R-AD-13) */
  aliases: AnonAlias[];
  /** Chỉ có khi myRole = 'owner': số lời mời `pending_owner` còn hạn */
  pendingCount?: number;
  /** Để giao diện điền {thời gian tự xóa} */
  messageTtlSeconds: number;
  /** Giờ máy chủ, để giao diện bù lệch đồng hồ (FRS RR-AD-07) */
  serverNow: string;
};

/** Lời mời gửi tới tôi (B17) – không có người mời (R-AD-07) */
export type AnonInviteForMe = { id: number; groupName: string; expiresAt: string };

/** Lời mời đang chờ trong màn hình duyệt (B9 trưởng nhóm, B10, B11) – không có người đề xuất (R-AD-08a) */
export type AnonInviteForOwner = {
  id: number;
  status: 'pending_owner' | 'pending_invitee';
  expiresAt: string;
  /** Ngoại lệ duy nhất của R-AD-14 (R-AD-08) */
  invitee: { displayName: string };
};

/** B1 – 201; B18 – 200: báo ngay biệt danh của người vào nhóm (R-AD-12a) */
export type AnonJoinedResponse = { groupId: number; groupName: string; myAlias: AnonAlias };
/** B2 */
export type ListAnonGroupsResponse = { items: AnonGroupSummary[] };
/** B9 (trưởng nhóm) – 201; B11 – 200 */
export type AnonInviteResponse = { invite: AnonInviteForOwner };
/** B9 (thành viên thường) – LUÔN 202, kể cả khi không tạo bản ghi (R-AD-06a) */
export type AnonProposedResponse = { result: 'proposed' };
/**
 * Một tin của nhóm ẩn danh (B5, B6, `anon:send`, `anon:message_new`). KHÔNG có mã người gửi (R-AD-14, R-AD-15):
 * chỉ biệt danh lúc gửi (null với tin hệ thống) và cờ `mine` dựng riêng cho từng người nhận.
 */
export type AnonMessageDTO = {
  id: number;
  groupId: number;
  type: 'text' | 'system';
  content: string;
  alias: AnonAlias | null;
  /** Tin của chính người nhận → giao diện hiện "Bạn" (R-AD-12); luôn false với tin hệ thống */
  mine: boolean;
  createdAt: string;
  /** R-AD-17: giao diện đếm ngược và tự gỡ tin theo mốc này (R-AD-20) */
  expiresAt: string;
};
/** B5 – tin còn hạn, tăng dần theo id; `serverNow` để bù lệch đồng hồ (FRS RR-AD-07) */
export type AnonMessagePage = { items: AnonMessageDTO[]; hasMore: boolean; nextBefore: number | null; serverNow: string };
/** B6 – 201 (mới) hoặc 200 (`duplicate: true`, trả lại tin đã lưu, không phát lại) */
export type AnonSendResponse = { message: AnonMessageDTO; duplicate: boolean };
/** Ack của `anon:send` (LLD 3.14.5) */
export type AnonSendAck =
  | { ok: true; message: AnonMessageDTO; duplicate: boolean }
  | {
      ok: false;
      error: {
        code:
          | 'VALIDATION_ERROR'
          | 'MESSAGE_EMPTY'
          | 'ANON_MESSAGE_TOO_LONG'
          | 'CONVERSATION_NOT_FOUND'
          | 'ANON_RATE_LIMITED'
          | 'SESSION_INVALID'
          | 'INTERNAL_ERROR';
        messageKey: string | null;
      };
    };
/** B15 – `leave` = true: đã rời nhóm; false: còn ở nhóm với vai trò thành viên thường, giữ biệt danh (R-AD-31) */
export type AnonTransferResponse = { left: true } | { left: false; myRole: 'member' };
/** B10 */
export type ListAnonGroupInvitesResponse = { items: AnonInviteForOwner[] };
/** B17 */
export type ListMyAnonInvitesResponse = { items: AnonInviteForMe[] };

// ---------- Sự kiện Socket.IO (LLD 3.14.5) – phát tới phòng user:<id>, không có phòng theo nhóm ----------

/** `anon:invite_new`: tới người được mời (`invite`) hoặc trưởng nhóm khi có đề xuất (`approval`) */
export type AnonInviteNewPayload =
  | { kind: 'invite'; invite: AnonInviteForMe }
  | { kind: 'approval'; groupId: number; pendingCount: number };
/** `anon:member_changed`: tới từng thành viên hiện tại; không có vai trò (R-AD-13) */
export type AnonMemberChangedPayload = { groupId: number; aliases: AnonAlias[]; memberCount: number };
/** `anon:message_new`: tới từng thành viên hiện tại, kể cả các tab khác của người gửi; `mine` dựng riêng từng người */
export type AnonMessageNewPayload = { groupId: number; message: AnonMessageDTO };
/** `anon:messages_expired`: bộ hẹn giờ (R-AD-19b) đã xóa các tin này */
export type AnonMessagesExpiredPayload = { groupId: number; messageIds: number[] };
/** `anon:group_dissolved`: tới mọi người là thành viên ngay trước khi giải tán (R-AD-29b) */
export type AnonGroupDissolvedPayload = { groupId: number; groupName: string };
/** `anon:message_deleted`: trưởng nhóm vừa xóa một tin (R-AD-24) */
export type AnonMessageDeletedPayload = { groupId: number; messageId: number };
/** `anon:messages_cleared`: trưởng nhóm vừa xóa toàn bộ hội thoại; ngay sau đó là `anon:message_new` với S-AD-05 (R-AD-25) */
export type AnonMessagesClearedPayload = { groupId: number };
/** `anon:removed`: CHỈ tới người bị xóa (`removed`) hoặc người vừa rời (`left`), mọi tab; không kèm nội dung (R-AD-26, R-AD-28) */
export type AnonRemovedPayload = { groupId: number; reason: 'removed' | 'left' };
/** `anon:owner_granted`: CHỈ tới người nhận quyền trưởng nhóm (R-AD-32) */
export type AnonOwnerGrantedPayload = { groupId: number };
