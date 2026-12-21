/**
 * Danh mục thông báo – chép NGUYÊN VĂN từ FRS (docs/03-frs.md) mục 3.6.
 * Không tự sửa câu chữ ở đây (HLD G-04). Muốn đổi thì sửa FRS trước.
 */
export const MESSAGES = {
  'E-GEN-01': 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
  'E-GEN-02': 'Vui lòng nhập {tên ô}.',
  'E-GEN-03': 'Không tìm thấy người dùng đã chọn. Vui lòng chọn lại.',
  'E-TK01-01': 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác.',
  'E-TK01-02': 'Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới.',
  'E-TK01-03': 'Vui lòng nhập tên hiển thị (tối đa 50 ký tự).',
  'E-TK02-01': 'Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số.',
  'E-TK03-01': 'Tên đăng nhập hoặc mật khẩu không đúng.',
  'E-TK03-02': 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
  'E-TK03-03': 'Vui lòng nhập tên đăng nhập và mật khẩu.',
  'E-TK04-01': 'Mật khẩu cũ không đúng.',
  'E-CH01-01': 'Không thể tạo hội thoại với chính mình.',
  'E-CH02-01': 'Tin nhắn vượt quá 5.000 ký tự.',
  'E-CH02-03': 'Không tìm thấy hội thoại hoặc bạn không có quyền truy cập.',
  'E-CH03-01': 'Không tải được tin nhắn. Vui lòng thử lại.',
  'E-NH01-01': 'Vui lòng nhập tên nhóm (tối đa 100 ký tự).',
  'E-NH01-02': 'Vui lòng chọn ít nhất 2 thành viên.',
  'E-NH03-01': 'Bạn không có quyền thực hiện thao tác này.',
  'E-NH03-02': 'Người này đã là thành viên của nhóm.',
  'E-NH03-03': 'Trưởng nhóm không thể rời nhóm.',
  'I-TK01': 'Đăng ký thành công. Vui lòng đăng nhập.',
  'I-TK04': 'Đổi mật khẩu thành công.',
  'I-TK05': 'Đã cập nhật tên hiển thị.',
  'I-TK06': 'Không tìm thấy người dùng phù hợp.',
  'I-TK06-2': 'Nhập ít nhất 2 ký tự để tìm.',
  'I-CH03': 'Đã hiển thị toàn bộ tin nhắn.',
  'I-CH06': 'Chưa có cuộc trò chuyện nào. Hãy tìm đồng nghiệp để bắt đầu.',
  'I-NH03': 'Bạn không còn là thành viên của nhóm này.',
  'I-GEN-01': 'Mất kết nối. Đang thử kết nối lại…',
  // ---------- AD – Nhóm chat ẩn danh (FRS mục 3.6, nguyên văn) ----------
  'E-AD02-01': 'Người này đã là thành viên của nhóm.',
  'E-AD02-02': 'Người này đang có lời mời chờ xử lý.',
  'E-AD02-03': 'Nhóm đã đủ 50 thành viên (tính cả lời mời đang chờ).',
  'E-AD04-01': 'Bạn gửi quá nhanh. Mỗi người chỉ gửi được tối đa 10 tin mỗi phút trong một nhóm.',
  'E-AD04-02': 'Tin nhắn vượt quá 2.000 ký tự.',
  'E-AD05-01': 'Chỉ trưởng nhóm mới thực hiện được thao tác này.',
  'E-AD06-01': 'Trưởng nhóm cần chuyển quyền hoặc giải tán nhóm trước khi rời nhóm.',
  'E-AD06-02': 'Biệt danh đã chọn không còn là thành viên của nhóm. Vui lòng chọn lại.',
  'I-AD01-01': 'Chưa có nhóm ẩn danh nào.',
  'I-AD02-01': 'Đã gửi lời mời.',
  'I-AD02-02': 'Đã gửi đề xuất tới trưởng nhóm.',
  'I-AD02-03': 'Bạn được mời vào nhóm ẩn danh',
  'I-AD02-04': 'Không có lời mời nào.',
  'I-AD02-05': 'Không có yêu cầu nào đang chờ.',
  'I-AD03-01':
    'Bạn đã tham gia nhóm «{tên nhóm}» với biệt danh {biệt danh}. Mọi người trong nhóm chỉ thấy bạn là {biệt danh}.',
  'I-AD03-02': 'Bạn là {biệt danh}',
  'I-AD03-03':
    'Bạn đang ẩn danh dưới tên một loại quả. Tin nhắn tự xóa sau {thời gian tự xóa}. Trưởng nhóm biết ai được mời vào nhóm, nhưng không ai biết tin nào do ai gửi. Nhóm dùng để giải trí – hãy giữ lời lẽ lịch sự.',
  'I-AD04-01': 'còn {n} phút',
  'I-AD04-02': 'còn dưới 1 phút',
  'I-AD04-03': 'Chưa có tin nhắn nào. Tin nhắn trong nhóm tự xóa sau {thời gian tự xóa}.',
  'I-AD06-01': 'Bạn đã trở thành trưởng nhóm.',
  'I-AD06-02': 'Nhóm ẩn danh «{tên nhóm}» đã bị giải tán.',
  'S-AD-01': '{biệt danh} đã tham gia nhóm',
  'S-AD-02': '{biệt danh} đã rời nhóm',
  'S-AD-03': '{biệt danh} đã bị xóa khỏi nhóm',
  'S-AD-04': 'Trưởng nhóm đã được chuyển giao',
  'S-AD-05': 'Trưởng nhóm đã xóa lịch sử trò chuyện',
  'C-AD-01': 'Xóa tin này? Mọi thành viên sẽ không còn thấy tin.',
  'C-AD-02': 'Xóa toàn bộ hội thoại? Mọi tin trong nhóm sẽ bị xóa và không thể khôi phục.',
  'C-AD-03': 'Xóa {biệt danh} khỏi nhóm?',
  'C-AD-04': 'Bạn chắc chắn muốn rời nhóm «{tên nhóm}»?',
  'C-AD-05': 'Bạn là trưởng nhóm. Trước khi rời nhóm, hãy chuyển quyền cho một thành viên khác hoặc giải tán nhóm.',
  'C-AD-06': 'Chuyển quyền trưởng nhóm cho {biệt danh}? Bạn sẽ trở thành thành viên thường và giữ nguyên biệt danh.',
  'C-AD-07': 'Giải tán nhóm «{tên nhóm}»? Mọi tin, thành viên và lời mời sẽ bị xóa. Không thể khôi phục.',
} as const;

export type MessageKey = keyof typeof MESSAGES;

/** Tên ô dùng để điền vào chỗ {tên ô} của E-GEN-02 (chữ thường, giữa câu). */
export const FIELD_LABELS: Record<string, string> = {
  username: 'tên đăng nhập',
  password: 'mật khẩu',
  displayName: 'tên hiển thị',
  oldPassword: 'mật khẩu cũ',
  newPassword: 'mật khẩu mới',
};

export function isMessageKey(key: unknown): key is MessageKey {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(MESSAGES, key);
}

/** Lấy câu thông báo theo mã; với E-GEN-02 thì điền tên ô. */
export function messageText(key: MessageKey, field?: string): string {
  const text: string = MESSAGES[key];
  if (key === 'E-GEN-02') {
    return text.replace('{tên ô}', (field && FIELD_LABELS[field]) || 'thông tin');
  }
  return text;
}

/**
 * Điền các chỗ trống dạng "{tên}" của một câu (ví dụ I-AD03-01: {tên nhóm}, {biệt danh}).
 * Chỗ trống không có giá trị thì giữ nguyên.
 */
export function formatMessage(key: MessageKey, vars: Record<string, string | number>): string {
  const text: string = MESSAGES[key];
  return text.replace(/\{([^{}]+)\}/g, (all, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : all,
  );
}
