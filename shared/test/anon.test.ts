/**
 * AD – phần dùng chung (LLD 3.14.2, 3.14.3): T-AD-18 (danh sách quả), biệt danh có số (R-AD-11a),
 * thứ tự biệt danh (R-AD-14a), câu thông báo có chỗ trống (FRS mục 3.6), lược đồ zod.
 */
import { describe, expect, it } from 'vitest';
import {
  anonAliasParamSchema,
  anonTransferBodySchema,
  ANON_ALIAS_CODE_MAX,
  ERROR_CODES,
  FRUIT_ALIASES,
  MESSAGES,
  aliasColorIndex,
  aliasFromCode,
  aliasLabel,
  anonCreateGroupSchema,
  anonInviteBodySchema,
  anonMessageContentSchema,
  anonMessagesQuerySchema,
  anonSendSchema,
  anonTtlLabel,
  checkAnonMessageContent,
  clientMsgIdSchema,
  normalizeAnonContent,
  compareAliases,
  formatMessage,
} from '../src/index';

describe('T-AD-18: FRUIT_ALIASES (R-AD-11)', () => {
  it('có ít nhất 60 mục; mã duy nhất, chỉ gồm a-z, 0-9, "-", dài ≤ 30, không kết thúc bằng -<số>; tên duy nhất', () => {
    expect(FRUIT_ALIASES.length).toBeGreaterThanOrEqual(60);
    const codes = FRUIT_ALIASES.map((f) => f.code);
    const names = FRUIT_ALIASES.map((f) => f.name);
    expect(new Set(codes).size).toBe(codes.length);
    expect(new Set(names).size).toBe(names.length);
    for (const f of FRUIT_ALIASES) {
      expect(f.code, f.code).toMatch(/^[a-z0-9-]{1,30}$/);
      expect(f.code, f.code).not.toMatch(/-[0-9]+$/);
      expect(f.name.trim(), f.code).toBe(f.name);
      expect(f.name.normalize('NFC'), f.code).toBe(f.name);
      // Mã có số dài nhất vẫn vừa cột alias_code (ERD 3.11.4)
      expect(`${f.code}-99`.length).toBeLessThanOrEqual(ANON_ALIAS_CODE_MAX);
    }
  });
});

describe('aliasFromCode / aliasLabel (R-AD-11, R-AD-11a)', () => {
  it('quả có emoji, quả không có emoji', () => {
    expect(aliasFromCode('dua-hau')).toEqual({ code: 'dua-hau', name: 'Dưa hấu', emoji: '🍉' });
    expect(aliasLabel(aliasFromCode('dua-hau'))).toBe('🍉 Dưa hấu');
    expect(aliasFromCode('sau-rieng')).toEqual({ code: 'sau-rieng', name: 'Sầu riêng', emoji: null });
    expect(aliasLabel(aliasFromCode('sau-rieng'))).toBe('Sầu riêng');
  });

  it('biệt danh có số: mã <mã quả>-<số>, tên "<tên quả> <số>", giữ emoji của quả gốc', () => {
    expect(aliasFromCode('xoai-2')).toEqual({ code: 'xoai-2', name: 'Xoài 2', emoji: '🥭' });
    expect(aliasFromCode('dua-hau-13')).toEqual({ code: 'dua-hau-13', name: 'Dưa hấu 13', emoji: '🍉' });
    expect(aliasFromCode('mit-3')).toEqual({ code: 'mit-3', name: 'Mít 3', emoji: null });
  });

  it('dùng được danh sách quả rút gọn (test R-AD-11a)', () => {
    const fruits = [{ code: 'a', name: 'Quả A', emoji: null }];
    expect(aliasFromCode('a-2', fruits)).toEqual({ code: 'a-2', name: 'Quả A 2', emoji: null });
  });

  it('xếp theo tên quả, thứ tự chữ cái tiếng Việt (R-AD-14a): D trước Đ, "Xoài" trước "Xoài 2"', () => {
    const sorted = ['xoai-2', 'dao', 'dua', 'chuoi', 'xoai', 'oi', 'o-liu'].map((c) => aliasFromCode(c)).sort(compareAliases);
    expect(sorted.map((a) => a.name)).toEqual(['Chuối', 'Dứa', 'Đào', 'Ô liu', 'Ổi', 'Xoài', 'Xoài 2']);
  });

  it('màu nền ảnh chữ cái cố định theo mã, nằm trong 0..4', () => {
    for (const f of FRUIT_ALIASES) {
      const i = aliasColorIndex(f.code);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(5);
      expect(aliasColorIndex(f.code)).toBe(i);
    }
  });
});

describe('Câu thông báo AD (FRS mục 3.6)', () => {
  it('I-AD03-01 điền tên nhóm và biệt danh (R-AD-12a)', () => {
    expect(formatMessage('I-AD03-01', { 'tên nhóm': 'Hội trà chiều', 'biệt danh': '🍉 Dưa hấu' })).toBe(
      'Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh 🍉 Dưa hấu. Mọi người trong nhóm chỉ thấy bạn là 🍉 Dưa hấu.',
    );
    expect(formatMessage('I-AD03-02', { 'biệt danh': '🍉 Dưa hấu' })).toBe('Bạn là 🍉 Dưa hấu');
  });

  it('{thời gian tự xóa}: 900 giây → "15 phút", 60 giây → "1 phút"', () => {
    expect(anonTtlLabel(900)).toBe('15 phút');
    expect(anonTtlLabel(60)).toBe('1 phút');
    expect(formatMessage('I-AD03-03', { 'thời gian tự xóa': anonTtlLabel(900) })).toContain('Tin nhắn tự xóa sau 15 phút.');
  });

  it('mọi mã lỗi ANON_* trỏ tới câu có trong danh mục', () => {
    for (const [code, def] of Object.entries(ERROR_CODES)) {
      if (!code.startsWith('ANON_')) continue;
      expect(def.messageKey && MESSAGES[def.messageKey], code).toBeTruthy();
    }
    expect(Object.keys(ERROR_CODES).filter((c) => c.startsWith('ANON_'))).toHaveLength(8);
  });
});

describe('Lược đồ zod AD (LLD 3.14.3)', () => {
  it('B1: tên nhóm bỏ khoảng trắng hai đầu, 1–100 ký tự; rỗng / chỉ khoảng trắng / 101 ký tự → E-NH01-01', () => {
    expect(anonCreateGroupSchema.parse({ name: '  Hội trà chiều  ' })).toEqual({ name: 'Hội trà chiều' });
    expect(anonCreateGroupSchema.safeParse({ name: 'ắ'.repeat(100) }).success).toBe(true);
    for (const name of ['', '   ', 'a'.repeat(101), undefined]) {
      const r = anonCreateGroupSchema.safeParse({ name });
      expect(r.success, String(name)).toBe(false);
      expect(r.error?.issues[0]?.message).toBe('E-NH01-01');
    }
  });

  it('B9: userId là số nguyên dương; trường lạ bị bỏ', () => {
    expect(anonInviteBodySchema.parse({ userId: 5, inviterId: 1 })).toEqual({ userId: 5 });
    for (const userId of [0, -1, 1.5, '5', null]) expect(anonInviteBodySchema.safeParse({ userId }).success).toBe(false);
  });
});

describe('AD-04 – nội dung tin, mã chống trùng, query (LLD 3.14.3; R-AD-16, R-AD-21)', () => {
  it('normalizeAnonContent: NFC, bỏ khoảng trắng hai đầu, giữ xuống dòng bên trong', () => {
    expect(normalizeAnonContent('  Chào\ncả nhà  \n')).toBe('Chào\ncả nhà');
    expect(normalizeAnonContent('Tiếng')).toBe('Tiếng'); // NFD → NFC
  });

  it('checkAnonMessageContent: rỗng, 2.000/2.001 code point, \\u0000', () => {
    expect(checkAnonMessageContent('')).toBe('MESSAGE_EMPTY');
    expect(checkAnonMessageContent(normalizeAnonContent(' \n\t '))).toBe('MESSAGE_EMPTY');
    expect(checkAnonMessageContent('🍉'.repeat(2000))).toBeNull();
    expect(checkAnonMessageContent('a'.repeat(2001))).toBe('ANON_MESSAGE_TOO_LONG');
    expect(checkAnonMessageContent('a\u0000b')).toBe('VALIDATION_ERROR');
    expect(anonMessageContentSchema.safeParse('a'.repeat(2001)).error?.issues[0]?.message).toBe('ANON_MESSAGE_TOO_LONG');
    expect(anonMessageContentSchema.parse('  ok  ')).toBe('ok');
  });

  it('clientMsgIdSchema: 1–64 ký tự [A-Za-z0-9_-]; UUID hợp lệ', () => {
    expect(clientMsgIdSchema.safeParse('3f1c2a9e-7b4d-4c1e-9a8f-0d2b6e5c4a11').success).toBe(true);
    for (const bad of ['', 'a'.repeat(65), 'có dấu', 'a b']) expect(clientMsgIdSchema.safeParse(bad).success, bad).toBe(false);
  });

  it('anonSendSchema bỏ trường lạ (senderId); anonMessagesQuerySchema không nhận cả before lẫn after', () => {
    const p = anonSendSchema.parse({ groupId: 1, content: 'x', clientMsgId: 'abc', senderId: 9 });
    expect(p).toEqual({ groupId: 1, content: 'x', clientMsgId: 'abc' });
    expect(anonMessagesQuerySchema.safeParse({ before: '5' }).data).toEqual({ before: 5 });
    expect(anonMessagesQuerySchema.safeParse({ before: '5', after: '6' }).success).toBe(false);
    expect(anonMessagesQuerySchema.safeParse({ after: '0' }).success).toBe(false);
  });
});

describe('AD-05, AD-06 – lược đồ biệt danh và chuyển quyền (LLD 3.14.3)', () => {
  it('anonAliasParamSchema: a-z, chữ số, "-", 1–40 ký tự (kể cả biệt danh có số); sai mẫu bị từ chối', () => {
    for (const ok of ['xoai', 'dua-hau', 'xoai-2', 'a'.repeat(40)]) expect(anonAliasParamSchema.safeParse(ok).success, ok).toBe(true);
    for (const bad of ['', 'XOAI', 'xoài', 'xo ai', 'xoai_2', 'a'.repeat(41), 7]) {
      expect(anonAliasParamSchema.safeParse(bad).success, String(bad)).toBe(false);
    }
  });

  it('anonTransferBodySchema: bắt buộc alias đúng mẫu và leave là boolean; trường lạ bị bỏ', () => {
    expect(anonTransferBodySchema.parse({ alias: 'chuoi', leave: true, userId: 9 })).toEqual({ alias: 'chuoi', leave: true });
    expect(anonTransferBodySchema.safeParse({ alias: 'chuoi', leave: false }).success).toBe(true);
    for (const bad of [{}, { alias: 'chuoi' }, { leave: true }, { alias: 'chuoi', leave: 'true' }, { alias: 'Chuối', leave: true }]) {
      expect(anonTransferBodySchema.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });
});
