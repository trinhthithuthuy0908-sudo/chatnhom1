/**
 * A13–A17: tạo nhóm, đổi tên, thêm/xóa thành viên, rời nhóm (NH-01, NH-03, NH-04).
 * T-GRP-01, T-GRP-04, T-GRP-05, T-GRP-07 (LLD 3.12) + các mã lỗi LLD 3.4.3.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ConversationSummary, MessageDTO } from '@chat/shared';
import { countRows, createGroup, openDirect, userA, userB, userC, userD } from '../helpers/factories';
import { http, people, type Person } from '../helpers/people';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person;

beforeEach(async () => {
  t = await startTestServer();
  [a, b, c, d] = await people(t, [userA, userB, userC, userD]);
});
afterEach(async () => {
  await t.close();
});

const memberIdsOf = async (p: Person, id: number) =>
  ((await http(t, p).get(`/api/conversations/${id}`)).body.members as { user: { id: number }; role: string }[])
    .map((m) => `${m.user.id}:${m.role}`)
    .sort();
const history = async (p: Person, id: number): Promise<MessageDTO[]> =>
  (await http(t, p).get(`/api/conversations/${id}/messages`)).body.items;

describe('A13 POST /api/conversations/group (NH-01) – T-GRP-01', () => {
  it('A tạo "Phòng Kế hoạch" với B, C → 201, 3 thành viên, A là owner; nhóm hiện trong A9 của A, B, C (AC-NH01-1)', async () => {
    const r = await http(t, a).post('/api/conversations/group', { name: '  Phòng Kế hoạch  ', memberIds: [b.id, c.id] });
    expect(r.status).toBe(201);
    const conv: ConversationSummary = r.body.conversation;
    expect(conv).toMatchObject({ type: 'group', name: 'Phòng Kế hoạch', peer: null, memberCount: 3, myRole: 'owner', unread: 0 });
    expect(await memberIdsOf(a, conv.id)).toEqual([`${a.id}:owner`, `${b.id}:member`, `${c.id}:member`].sort());
    for (const p of [a, b, c]) {
      const list = (await http(t, p).get('/api/conversations')).body.items as ConversationSummary[];
      expect(list.map((x) => x.id)).toEqual([conv.id]);
      expect(list[0]!.myRole).toBe(p === a ? 'owner' : 'member');
    }
    expect((await http(t, d).get('/api/conversations')).body.items).toEqual([]);
    // NH-01 R6: không tạo tin hệ thống khi lập nhóm
    expect(await history(a, conv.id)).toEqual([]);
    expect(await countRows(t, 'message_read_cursors')).toBe(3);
  });

  it('chỉ chọn B → 400 GROUP_MIN_MEMBERS (E-NH01-02); chọn trùng B hai lần cũng chưa đủ; không tạo nhóm (AC-NH01-2)', async () => {
    const r1 = await http(t, a).post('/api/conversations/group', { name: 'Nhóm', memberIds: [b.id] });
    expect(r1.status).toBe(400);
    expect(r1.body.error).toMatchObject({ code: 'GROUP_MIN_MEMBERS', messageKey: 'E-NH01-02' });
    const r2 = await http(t, a).post('/api/conversations/group', { name: 'Nhóm', memberIds: [b.id, b.id] });
    expect(r2.body.error.code).toBe('GROUP_MIN_MEMBERS');
    expect(await countRows(t, 'conversations')).toBe(0);
  });

  it('tên rỗng / chỉ khoảng trắng / 101 ký tự → 400 GROUP_NAME_INVALID (E-NH01-01); 100 ký tự có dấu thì được (AC-NH01-3)', async () => {
    for (const name of ['', '   ', 'ắ'.repeat(101)]) {
      const r = await http(t, a).post('/api/conversations/group', { name, memberIds: [b.id, c.id] });
      expect(r.status, JSON.stringify(name)).toBe(400);
      expect(r.body.error).toMatchObject({ code: 'GROUP_NAME_INVALID', messageKey: 'E-NH01-01' });
    }
    expect((await http(t, a).post('/api/conversations/group', { memberIds: [b.id, c.id] })).body.error.code).toBe(
      'GROUP_NAME_INVALID',
    );
    expect((await http(t, a).post('/api/conversations/group', { name: 'ắ'.repeat(100), memberIds: [b.id, c.id] })).status).toBe(201);
  });

  it('danh sách có chính mình → 400 VALIDATION_ERROR; người không tồn tại → 400 MEMBER_NOT_FOUND (E-GEN-03); sai kiểu → 400', async () => {
    const self = await http(t, a).post('/api/conversations/group', { name: 'N', memberIds: [a.id, b.id, c.id] });
    expect(self.status).toBe(400);
    expect(self.body.error.code).toBe('VALIDATION_ERROR');
    const missing = await http(t, a).post('/api/conversations/group', { name: 'N', memberIds: [b.id, 99999] });
    expect(missing.status).toBe(400);
    expect(missing.body.error).toMatchObject({ code: 'MEMBER_NOT_FOUND', messageKey: 'E-GEN-03' });
    expect((await http(t, a).post('/api/conversations/group', { name: 'N', memberIds: 'b,c' })).status).toBe(400);
    expect((await http(t, a).post('/api/conversations/group', { name: 'N', memberIds: [b.id, -1] })).status).toBe(400);
    expect(await countRows(t, 'conversations')).toBe(0);
  });

  it('trường lạ ownerId trong body bị bỏ qua: người tạo (theo phiên) là owner (LLD C-08)', async () => {
    const r = await http(t, a).post('/api/conversations/group', { name: 'N', memberIds: [b.id, c.id], ownerId: b.id });
    expect(r.status).toBe(201);
    expect(await memberIdsOf(a, r.body.conversation.id)).toContain(`${a.id}:owner`);
    expect(await memberIdsOf(a, r.body.conversation.id)).toContain(`${b.id}:member`);
  });
});

describe('A14–A16 chỉ trưởng nhóm – T-GRP-04 (AC-NH03-3)', () => {
  it('thành viên B đổi tên / thêm D / xóa C → 403 NOT_GROUP_OWNER (E-NH03-01); dữ liệu không đổi', async () => {
    const g = await createGroup(t, a.cookie, 'Phòng Kế hoạch', [b.id, c.id]);
    const before = await memberIdsOf(a, g);
    const rename = await http(t, b).patch(`/api/conversations/${g}`, { name: 'Đổi bậy' });
    const add = await http(t, b).post(`/api/conversations/${g}/members`, { userId: d.id });
    const remove = await http(t, b).del(`/api/conversations/${g}/members/${c.id}`);
    for (const r of [rename, add, remove]) {
      expect(r.status).toBe(403);
      expect(r.body.error).toMatchObject({ code: 'NOT_GROUP_OWNER', messageKey: 'E-NH03-01' });
    }
    expect(await memberIdsOf(a, g)).toEqual(before);
    expect((await http(t, a).get(`/api/conversations/${g}`)).body.conversation.name).toBe('Phòng Kế hoạch');
    expect(await countRows(t, 'messages')).toBe(0);
  });

  it('A14–A17 trên hội thoại 1-1 → 400 NOT_A_GROUP', async () => {
    const dm = await openDirect(t, a.cookie, b.id);
    expect((await http(t, a).patch(`/api/conversations/${dm}`, { name: 'x' })).body.error.code).toBe('NOT_A_GROUP');
    expect((await http(t, a).post(`/api/conversations/${dm}/members`, { userId: c.id })).body.error.code).toBe('NOT_A_GROUP');
    expect((await http(t, a).del(`/api/conversations/${dm}/members/${b.id}`)).body.error.code).toBe('NOT_A_GROUP');
    expect((await http(t, a).post(`/api/conversations/${dm}/leave`)).body.error.code).toBe('NOT_A_GROUP');
    expect(await countRows(t, 'conversation_members')).toBe(2);
  });
});

describe('A14 đổi tên', () => {
  it('trưởng nhóm đổi tên → 200, tên mới, có tin hệ thống group_renamed; tên không hợp lệ → 400', async () => {
    const g = await createGroup(t, a.cookie, 'Cũ', [b.id, c.id]);
    const r = await http(t, a).patch(`/api/conversations/${g}`, { name: ' Nhóm Dự án ' });
    expect(r.status).toBe(200);
    expect(r.body.conversation.name).toBe('Nhóm Dự án');
    const h = await history(c, g);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ type: 'system', sender: null, systemEvent: 'group_renamed', content: 'An Nguyễn đã đổi tên nhóm thành “Nhóm Dự án”' });
    const bad = await http(t, a).patch(`/api/conversations/${g}`, { name: '' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('GROUP_NAME_INVALID');
  });
});

describe('A15 thêm thành viên', () => {
  it('201; người mới đọc được toàn bộ lịch sử; thêm lại → 409 ALREADY_MEMBER (E-NH03-02); người không tồn tại → 404 MEMBER_NOT_FOUND', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    await http(t, a).patch(`/api/conversations/${g}`, { name: 'Nhóm 2' }); // có 1 tin trước khi D vào
    const r = await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id });
    expect(r.status).toBe(201);
    expect(r.body).toEqual({ member: { user: { id: d.id, username: userD.username, displayName: userD.displayName }, role: 'member' } });
    expect((await history(d, g)).map((m) => m.content)).toEqual([
      'An Nguyễn đã đổi tên nhóm thành “Nhóm 2”',
      'An Nguyễn đã thêm Dũng Phạm vào nhóm',
    ]);
    const again = await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id });
    expect(again.status).toBe(409);
    expect(again.body.error).toMatchObject({ code: 'ALREADY_MEMBER', messageKey: 'E-NH03-02' });
    const owner = await http(t, a).post(`/api/conversations/${g}/members`, { userId: a.id });
    expect(owner.status).toBe(409);
    const missing = await http(t, a).post(`/api/conversations/${g}/members`, { userId: 99999 });
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('MEMBER_NOT_FOUND');
    expect((await history(a, g)).filter((m) => m.type === 'system')).toHaveLength(2); // lỗi không sinh tin hệ thống
  });
});

describe('A16 xóa thành viên', () => {
  it('204; người bị xóa nhận 404 ở A10/A11 và không còn thấy nhóm (AC-NH03-2, R6)', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    expect((await http(t, a).del(`/api/conversations/${g}/members/${c.id}`)).status).toBe(204);
    expect((await http(t, c).get(`/api/conversations/${g}`)).status).toBe(404);
    expect((await http(t, c).get(`/api/conversations/${g}/messages`)).body.error.code).toBe('CONVERSATION_NOT_FOUND');
    expect((await http(t, c).get('/api/conversations')).body.items).toEqual([]);
    expect((await history(b, g)).at(-1)?.content).toBe('An Nguyễn đã xóa Cường Lê khỏi nhóm');
    // mốc đọc của C bị xóa theo (ON DELETE CASCADE)
    expect((await t.query('SELECT count(*) AS n FROM message_read_cursors WHERE user_id = ?', [c.id]))[0]).toEqual({ n: 0 });
  });

  it('trưởng nhóm tự xóa mình → 400 CANNOT_REMOVE_OWNER; xóa người không thuộc nhóm → 404 MEMBER_NOT_FOUND; :userId sai → 400', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    const self = await http(t, a).del(`/api/conversations/${g}/members/${a.id}`);
    expect(self.status).toBe(400);
    expect(self.body.error.code).toBe('CANNOT_REMOVE_OWNER');
    const notIn = await http(t, a).del(`/api/conversations/${g}/members/${d.id}`);
    expect(notIn.status).toBe(404);
    expect(notIn.body.error.code).toBe('MEMBER_NOT_FOUND');
    expect((await http(t, a).del(`/api/conversations/${g}/members/abc`)).status).toBe(400);
    expect(await countRows(t, 'messages')).toBe(0);
    expect(await countRows(t, 'conversation_members')).toBe(3);
  });

  it('NH-03 R5: xóa hết, nhóm chỉ còn trưởng nhóm', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    await http(t, a).del(`/api/conversations/${g}/members/${b.id}`).expect(204);
    await http(t, a).del(`/api/conversations/${g}/members/${c.id}`).expect(204);
    expect(await memberIdsOf(a, g)).toEqual([`${a.id}:owner`]);
  });
});

describe('A17 rời nhóm – T-GRP-05 (AC-NH03-4)', () => {
  it('B rời → 204, có tin "Bình Trần đã rời nhóm"; B mất quyền xem; trưởng nhóm rời → 403 OWNER_CANNOT_LEAVE (E-NH03-03)', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    expect((await http(t, b).post(`/api/conversations/${g}/leave`)).status).toBe(204);
    expect((await history(c, g)).map((m) => m.content)).toEqual(['Bình Trần đã rời nhóm']);
    expect((await http(t, b).get(`/api/conversations/${g}/messages`)).status).toBe(404);
    expect((await http(t, b).post(`/api/conversations/${g}/leave`)).status).toBe(404); // rời lần 2: không còn là thành viên
    const owner = await http(t, a).post(`/api/conversations/${g}/leave`);
    expect(owner.status).toBe(403);
    expect(owner.body.error).toMatchObject({ code: 'OWNER_CANNOT_LEAVE', messageKey: 'E-NH03-03' });
    expect(await memberIdsOf(a, g)).toEqual([`${a.id}:owner`, `${c.id}:member`].sort());
  });
});

describe('T-GRP-07: thay đổi thành viên và tin hệ thống nằm trong CÙNG giao dịch (UC U-07)', () => {
  for (const [name, act] of [
    ['thêm', (g: number) => http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id })],
    ['xóa', (g: number) => http(t, a).del(`/api/conversations/${g}/members/${c.id}`)],
    ['rời', (g: number) => http(t, b).post(`/api/conversations/${g}/leave`)],
    ['đổi tên', (g: number) => http(t, a).patch(`/api/conversations/${g}`, { name: 'Tên mới' })],
  ] as const) {
    it(`${name}: lỗi khi INSERT tin hệ thống → 500, thành viên/tên KHÔNG đổi, không có tin nào`, async () => {
      const g = await createGroup(t, a.cookie, 'Tên cũ', [b.id, c.id]);
      const before = await memberIdsOf(a, g);
      const original = t.ctx.repos.messages.insertSystem;
      t.ctx.repos.messages.insertSystem = async () => {
        throw new Error('lỗi khi ghi tin hệ thống (giả lập)');
      };
      try {
        expect((await act(g)).status).toBe(500);
      } finally {
        t.ctx.repos.messages.insertSystem = original;
      }
      expect(await memberIdsOf(a, g)).toEqual(before);
      expect((await http(t, a).get(`/api/conversations/${g}`)).body.conversation.name).toBe('Tên cũ');
      expect(await countRows(t, 'messages')).toBe(0);
      expect(await countRows(t, 'message_read_cursors')).toBe(3);
    });
  }
});
