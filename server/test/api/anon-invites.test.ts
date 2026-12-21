/**
 * AD-02 – mời, đề xuất, duyệt, từ chối, hủy; đồng ý / từ chối lời mời (B9–B13, B17–B19).
 * T-AD-05 đến T-AD-17 (LLD 3.14.9.4, 3.14.9.5; ERD QA6).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AnonInviteNewPayload } from '@chat/shared';
import { userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { collect, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  OWNER_INVITE_ALLOW,
  addToGroup,
  anonRowsOf,
  createAnonGroup,
  expectNoIdentity,
  identityStrings,
  inviteAs,
  inviteStatus,
  seedInvite,
  seedMembers,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userD, userE] as const;
const FORBIDDEN = identityStrings(ALL);
const DAY = 24 * 3600 * 1000;

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person, e: Person;
let pool: ReturnType<typeof socketPool>;

beforeEach(async () => {
  // Phiên dài 30 ngày để giả lập đồng hồ trôi 7 ngày mà phiên không hết hạn
  t = await startTestServer({ ttlHours: 24 * 30 });
  [a, b, c, d, e] = await people(t, ALL);
  pool = socketPool(t);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

const myInvites = async (p: Person) => (await http(t, p).get('/api/anon-invites')).body.items as { id: number }[];
const groupInvites = async (owner: Person, gid: number) =>
  (await http(t, owner).get(`/api/anon-groups/${gid}/invites`)).body.items as { id: number; status: string }[];
const inviteCount = async (gid: number) =>
  Number((await t.query<{ n: number }>('SELECT count(*) AS n FROM anon_invites WHERE group_id = ?', [gid]))[0]!.n);

describe('Trưởng nhóm mời → người được mời đồng ý (R-AD-03, R-AD-05, R-AD-11, R-AD-12a) – T-AD-05, T-AD-08, T-AD-22', () => {
  it('B nhận anon:invite_new realtime chỉ có tên nhóm; đồng ý → vào nhóm với quả khác mọi quả đã dùng; phản hồi chỉ có biệt danh của B', async () => {
    const g = await createAnonGroup(t, a);
    const sb = await pool.connect(b);
    const se = await pool.connect(e);
    const outsider = collect(se, 'anon:invite_new');
    const got = waitFor<AnonInviteNewPayload>(sb, 'anon:invite_new');

    const r = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: b.id });
    expect(r.status).toBe(201);
    expect(r.body.invite).toMatchObject({ status: 'pending_invitee', invitee: { displayName: 'Bình Trần' } });
    expect(Object.keys(r.body.invite).sort()).toEqual(['expiresAt', 'id', 'invitee', 'status']);
    expectNoIdentity(r.body, FORBIDDEN, { allow: OWNER_INVITE_ALLOW, label: 'B9 owner' });
    expect(await inviteStatus(t, r.body.invite.id)).toBe('pending_invitee');

    const ev = await got;
    expect(ev).toEqual({ kind: 'invite', invite: { id: r.body.invite.id, groupName: 'Hội trà chiều', expiresAt: r.body.invite.expiresAt } });
    expectNoIdentity(ev, FORBIDDEN, { label: 'anon:invite_new invite' });
    await sleep(100);
    expect(outsider).toEqual([]);

    // R-AD-07: B17 chỉ có id, groupName, expiresAt
    const list = await http(t, b).get('/api/anon-invites');
    expect(list.body.items).toEqual([{ id: r.body.invite.id, groupName: 'Hội trà chiều', expiresAt: r.body.invite.expiresAt }]);
    expectNoIdentity(list.body, FORBIDDEN, { label: 'B17' });

    // Chưa đồng ý → mọi API của nhóm trả 404, giống hệt nhóm không tồn tại (R-AD-05)
    const before = await http(t, b).get(`/api/anon-groups/${g.groupId}`);
    const ghost = await http(t, b).get('/api/anon-groups/999999');
    expect(before.status).toBe(404);
    expect(before.body).toEqual(ghost.body);
    expect((await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: c.id })).status).toBe(404);

    const acc = await http(t, b).post(`/api/anon-invites/${r.body.invite.id}/accept`);
    expect(acc.status).toBe(200);
    expect(Object.keys(acc.body).sort()).toEqual(['groupId', 'groupName', 'myAlias']);
    expect(acc.body.groupId).toBe(g.groupId);
    expect(acc.body.groupName).toBe('Hội trà chiều');
    expect(acc.body.myAlias.code).not.toBe(g.myAlias.code);
    expectNoIdentity(acc.body, FORBIDDEN, { label: 'B18' });

    const mine = await http(t, b).get(`/api/anon-groups/${g.groupId}`);
    expect(mine.body).toMatchObject({ myRole: 'member', myAlias: acc.body.myAlias });
    expect(await inviteStatus(t, r.body.invite.id)).toBe('accepted');
    expect(await myInvites(b)).toEqual([]);
    // R-AD-27: tin hệ thống S-AD-01 chỉ chứa biệt danh, có hạn (+900 giây)
    const sys = await t.query<{ type: string; content: string; sender_id: unknown; created_at: string; expires_at: string }>(
      'SELECT type, content, sender_id, created_at, expires_at FROM anon_messages WHERE group_id = ?',
      [g.groupId],
    );
    expect(sys).toHaveLength(1);
    const label = acc.body.myAlias.emoji ? `${acc.body.myAlias.emoji} ${acc.body.myAlias.name}` : acc.body.myAlias.name;
    expect(sys[0]).toMatchObject({ type: 'system', content: `${label} đã tham gia nhóm`, sender_id: null });
    expect(new Date(sys[0]!.expires_at).getTime() - new Date(sys[0]!.created_at).getTime()).toBe(900_000);
    expectNoIdentity(sys[0]!.content, FORBIDDEN, { label: 'S-AD-01' });
  });

  it('từ chối lời mời → declined, không vào nhóm; đồng ý lại / từ chối lại lời mời đã xử lý → 404 – T-AD-08', async () => {
    const g = await createAnonGroup(t, a);
    const inv = await inviteAs(t, a, g.groupId, d.id);
    expect((await http(t, d).post(`/api/anon-invites/${inv}/decline`)).status).toBe(204);
    expect(await inviteStatus(t, inv)).toBe('declined');
    expect(await myInvites(d)).toEqual([]);
    expect((await http(t, d).get(`/api/anon-groups/${g.groupId}`)).status).toBe(404);
    expect((await http(t, d).get('/api/anon-groups')).body.items).toEqual([]);
    expect((await http(t, d).post(`/api/anon-invites/${inv}/accept`)).status).toBe(404);
    expect((await http(t, d).post(`/api/anon-invites/${inv}/decline`)).status).toBe(404);
    expect((await anonRowsOf(t, g.groupId)).anon_members).toBe(1);
  });

  it('lời mời không phải của mình: người khác đồng ý / từ chối → 404 giống hệt lời mời không tồn tại (AP-AD-04)', async () => {
    const g = await createAnonGroup(t, a);
    const inv = await inviteAs(t, a, g.groupId, b.id);
    const ghost = await http(t, c).post('/api/anon-invites/999999/accept');
    for (const p of [c, a]) {
      const r1 = await http(t, p).post(`/api/anon-invites/${inv}/accept`);
      expect(r1.status).toBe(404);
      expect(r1.body).toEqual(ghost.body);
      expect((await http(t, p).post(`/api/anon-invites/${inv}/decline`)).status).toBe(404);
    }
    expect((await http(t, c).post('/api/anon-invites/abc/accept')).status).toBe(404);
    expect(await inviteStatus(t, inv)).toBe('pending_invitee');
  });
});

describe('Thành viên thường đề xuất → trưởng nhóm duyệt / từ chối (R-AD-04, R-AD-08, R-AD-08a) – T-AD-06, T-AD-07, T-AD-11, T-AD-12', () => {
  it('B đề xuất C → 202; C chưa thấy lời mời; A nhận anon:invite_new approval; A duyệt → C thấy lời mời, hạn mới 7 ngày; C đồng ý', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const sa = await pool.connect(a);
    const approval = waitFor<AnonInviteNewPayload>(sa, 'anon:invite_new');

    const r = await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: c.id });
    expect(r.status).toBe(202);
    expect(r.body).toEqual({ result: 'proposed' });
    expect(await approval).toEqual({ kind: 'approval', groupId: g.groupId, pendingCount: 1 });
    expect(await myInvites(c)).toEqual([]); // C CHƯA thấy

    // A thấy C với tên hiển thị thật, không thấy ai đề xuất (R-AD-08, R-AD-08a)
    const list = await http(t, a).get(`/api/anon-groups/${g.groupId}/invites`);
    expect(list.status).toBe(200);
    expect(list.body.items).toHaveLength(1);
    const item = list.body.items[0];
    expect(item).toMatchObject({ status: 'pending_owner', invitee: { displayName: 'Cường Lê' } });
    expect(Object.keys(item).sort()).toEqual(['expiresAt', 'id', 'invitee', 'status']);
    expect(Object.keys(item.invitee)).toEqual(['displayName']);
    expectNoIdentity(list.body, FORBIDDEN, { allow: OWNER_INVITE_ALLOW, label: 'B10' });
    expect((await http(t, a).get(`/api/anon-groups/${g.groupId}`)).body.pendingCount).toBe(1);

    // Duyệt sau 2 ngày → hạn = lúc duyệt + 7 ngày (R-AD-10a)
    const approvedAt = new Date(Date.now() + 2 * DAY);
    t.setNow(() => approvedAt);
    const sc = await pool.connect(c);
    const gotInvite = waitFor<AnonInviteNewPayload>(sc, 'anon:invite_new');
    const ap = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${item.id}/approve`);
    expect(ap.status).toBe(200);
    expect(ap.body.invite).toMatchObject({ id: item.id, status: 'pending_invitee', invitee: { displayName: 'Cường Lê' } });
    expect(new Date(ap.body.invite.expiresAt).getTime()).toBe(approvedAt.getTime() + 7 * DAY);
    expectNoIdentity(ap.body, FORBIDDEN, { allow: OWNER_INVITE_ALLOW, label: 'B11' });
    const ev = await gotInvite;
    expect(ev).toEqual({ kind: 'invite', invite: { id: item.id, groupName: 'Hội trà chiều', expiresAt: ap.body.invite.expiresAt } });

    expect((await myInvites(c)).map((x) => x.id)).toEqual([item.id]);
    expect((await http(t, c).post(`/api/anon-invites/${item.id}/accept`)).status).toBe(200);
    expect((await http(t, c).get(`/api/anon-groups/${g.groupId}`)).body.group.memberCount).toBe(3);
    // Đã đồng ý thì không còn trong màn hình duyệt (R-AD-08a)
    expect(await groupInvites(a, g.groupId)).toEqual([]);
  });

  it('A từ chối đề xuất → rejected, biến khỏi danh sách duyệt, người được đề xuất không bao giờ thấy lời mời, không vào nhóm', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    expect((await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id })).status).toBe(202);
    const [item] = await groupInvites(a, g.groupId);
    const r = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${item!.id}/reject`);
    expect(r.status).toBe(204);
    expect(await inviteStatus(t, item!.id)).toBe('rejected');
    expect(await groupInvites(a, g.groupId)).toEqual([]);
    expect(await myInvites(d)).toEqual([]);
    expect((await http(t, d).get(`/api/anon-groups/${g.groupId}`)).status).toBe(404);
    // Từ chối / duyệt lại lời mời đã xử lý → 404
    expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${item!.id}/reject`)).status).toBe(404);
    expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${item!.id}/approve`)).status).toBe(404);
  });

  it('duyệt / từ chối một lời mời pending_invitee (không phải đề xuất) → 404', async () => {
    const g = await createAnonGroup(t, a);
    const inv = await inviteAs(t, a, g.groupId, b.id);
    expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${inv}/approve`)).status).toBe(404);
    expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${inv}/reject`)).status).toBe(404);
    expect(await inviteStatus(t, inv)).toBe('pending_invitee');
  });
});

describe('Trưởng nhóm hủy lời mời; lời mời hết hạn (R-AD-10, R-AD-10a) – T-AD-15, T-AD-16, T-AD-17', () => {
  it('hủy → cancelled; biến khỏi danh sách của người được mời; bấm "Đồng ý" ở tab cũ → 404 E-CH02-03', async () => {
    const g = await createAnonGroup(t, a);
    const inv = await inviteAs(t, a, g.groupId, c.id);
    expect((await myInvites(c)).map((x) => x.id)).toEqual([inv]);
    expect((await http(t, a).del(`/api/anon-groups/${g.groupId}/invites/${inv}`)).status).toBe(204);
    expect(await inviteStatus(t, inv)).toBe('cancelled');
    expect(await myInvites(c)).toEqual([]);
    expect(await groupInvites(a, g.groupId)).toEqual([]);
    const late = await http(t, c).post(`/api/anon-invites/${inv}/accept`);
    expect(late.status).toBe(404);
    expect(late.body.error).toMatchObject({ code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' });
    // Hủy cả một đề xuất pending_owner
    await addToGroup(t, a, g.groupId, b);
    await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id });
    const [p] = await groupInvites(a, g.groupId);
    expect((await http(t, a).del(`/api/anon-groups/${g.groupId}/invites/${p!.id}`)).status).toBe(204);
    expect(await inviteStatus(t, p!.id)).toBe('cancelled');
    expect((await http(t, a).del(`/api/anon-groups/${g.groupId}/invites/${p!.id}`)).status).toBe(404);
  });

  it('quá 7 ngày: không còn hiển thị (B17, B10), đồng ý → 404, không tính vào giới hạn 50; mời lại được, lời mời cũ → expired', async () => {
    const g = await createAnonGroup(t, a);
    const old = await inviteAs(t, a, g.groupId, c.id);
    await seedMembers(t, g.groupId, 48); // 49 thành viên + 1 lời mời của C = 50 (đầy)
    const full = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id });
    expect(full.status).toBe(409);
    expect(full.body.error.code).toBe('ANON_GROUP_FULL');

    const later = Date.now() + 7 * DAY + 1000;
    t.setNow(() => new Date(later));
    expect(await myInvites(c)).toEqual([]);
    expect(await groupInvites(a, g.groupId)).toEqual([]);
    expect((await http(t, c).post(`/api/anon-invites/${old}/accept`)).status).toBe(404);
    // Lời mời quá hạn không còn được tính → mời D được
    expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id })).status).toBe(201);
    // Mời lại C (vẫn còn đúng 1 chỗ? không: 49 + D = 50) → hủy D rồi mời lại C
    const [dInv] = await groupInvites(a, g.groupId);
    await http(t, a).del(`/api/anon-groups/${g.groupId}/invites/${dInv!.id}`);
    const again = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: c.id });
    expect(again.status).toBe(201);
    expect(await inviteStatus(t, old)).toBe('expired');
    expect((await myInvites(c)).map((x) => x.id)).toEqual([again.body.invite.id]);
  });
});

describe('Mời trùng, mời thành viên, vượt 50 (R-AD-06, R-AD-06a, R-AD-09) – T-AD-09, T-AD-10, T-AD-13, T-AD-14', () => {
  it('trưởng nhóm mời người đã là thành viên → 409 ANON_ALREADY_MEMBER; mời người có lời mời chờ → 409 ANON_INVITE_PENDING; người không tồn tại → 404 MEMBER_NOT_FOUND', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    await inviteAs(t, a, g.groupId, c.id);
    const r1 = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: b.id });
    expect(r1.status).toBe(409);
    expect(r1.body.error).toMatchObject({ code: 'ANON_ALREADY_MEMBER', messageKey: 'E-AD02-01' });
    const self = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: a.id });
    expect(self.body.error.code).toBe('ANON_ALREADY_MEMBER');
    const r2 = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: c.id });
    expect(r2.status).toBe(409);
    expect(r2.body.error).toMatchObject({ code: 'ANON_INVITE_PENDING', messageKey: 'E-AD02-02' });
    const r3 = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: 999999 });
    expect(r3.status).toBe(404);
    expect(r3.body.error).toMatchObject({ code: 'MEMBER_NOT_FOUND', messageKey: 'E-GEN-03' });
    for (const body of [{}, { userId: 'x' }, { userId: -1 }]) {
      expect((await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, body)).status).toBe(400);
    }
  });

  it('R-AD-06a: thành viên thường đề xuất thành viên / người có lời mời chờ → phản hồi GIỐNG HỆT đề xuất hợp lệ, không tạo bản ghi', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    await addToGroup(t, a, g.groupId, c);
    await inviteAs(t, a, g.groupId, e.id);
    const before = await inviteCount(g.groupId);
    const asMember = await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: c.id });
    const asOwner = await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: a.id });
    const pending = await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: e.id });
    expect(await inviteCount(g.groupId)).toBe(before);
    const valid = await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id });
    expect(await inviteCount(g.groupId)).toBe(before + 1);
    for (const r of [asMember, asOwner, pending, valid]) {
      expect(r.status).toBe(202);
      expect(r.text).toBe(valid.text); // giống từng byte
    }
    // Đề xuất trùng lần nữa (D đang chờ duyệt) cũng không tạo thêm
    expect((await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id })).text).toBe(valid.text);
    expect(await inviteCount(g.groupId)).toBe(before + 1);
  });

  it('49 thành viên + 1 pending_invitee: mời thêm, duyệt đề xuất → 409 ANON_GROUP_FULL; pending_owner không bị tính; người đã được mời vẫn đồng ý được (50/50)', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    await seedMembers(t, g.groupId, 47); // 49 thành viên
    // pending_owner không chặn khi mời: chưa có pending_invitee
    await http(t, b).post(`/api/anon-groups/${g.groupId}/invites`, { userId: d.id }); // pending_owner của D
    const cInv = await inviteAs(t, a, g.groupId, c.id); // 49 + 1 = 50
    const more = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites`, { userId: e.id });
    expect(more.status).toBe(409);
    expect(more.body.error).toMatchObject({ code: 'ANON_GROUP_FULL', messageKey: 'E-AD02-03' });
    const [dReq] = (await groupInvites(a, g.groupId)).filter((x) => x.status === 'pending_owner');
    const ap = await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${dReq!.id}/approve`);
    expect(ap.status).toBe(409);
    expect(ap.body.error.code).toBe('ANON_GROUP_FULL');
    expect(await inviteStatus(t, dReq!.id)).toBe('pending_owner');

    expect((await http(t, c).post(`/api/anon-invites/${cInv}/accept`)).status).toBe(200);
    const info = await http(t, a).get(`/api/anon-groups/${g.groupId}`);
    expect(info.body.group).toMatchObject({ memberCount: 50, maxMembers: 50 });
  });

  it('hai người cùng đồng ý khi nhóm chỉ còn 1 chỗ → đúng 1 người vào, người kia 409 ANON_GROUP_FULL', async () => {
    const g = await createAnonGroup(t, a);
    await seedMembers(t, g.groupId, 48); // 49 thành viên
    const ib = await seedInvite(t, { groupId: g.groupId, inviteeId: b.id, inviterId: a.id, status: 'pending_invitee' });
    const ic = await seedInvite(t, { groupId: g.groupId, inviteeId: c.id, inviterId: a.id, status: 'pending_invitee' });
    const [rb, rc] = await Promise.all([
      http(t, b).post(`/api/anon-invites/${ib}/accept`),
      http(t, c).post(`/api/anon-invites/${ic}/accept`),
    ]);
    expect([rb.status, rc.status].sort()).toEqual([200, 409]);
    const loser = rb.status === 409 ? rb : rc;
    expect(loser.body.error.code).toBe('ANON_GROUP_FULL');
    expect((await anonRowsOf(t, g.groupId)).anon_members).toBe(50);
  });
});

describe('Thành viên gọi API của trưởng nhóm → 403 (GR-AD-02); kiểm tra thành viên trước trưởng nhóm', () => {
  it('B10, B11, B12, B13, B4 với thành viên thường → 403 ANON_NOT_OWNER; dữ liệu không đổi', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const inv = await inviteAs(t, a, g.groupId, c.id);
    const calls = [
      () => http(t, b).get(`/api/anon-groups/${g.groupId}/invites`),
      () => http(t, b).post(`/api/anon-groups/${g.groupId}/invites/${inv}/approve`),
      () => http(t, b).post(`/api/anon-groups/${g.groupId}/invites/${inv}/reject`),
      () => http(t, b).del(`/api/anon-groups/${g.groupId}/invites/${inv}`),
      () => http(t, b).del(`/api/anon-groups/${g.groupId}`),
    ];
    for (const call of calls) {
      const r = await call();
      expect(r.status).toBe(403);
      expect(r.body.error).toMatchObject({ code: 'ANON_NOT_OWNER', messageKey: 'E-AD05-01' });
    }
    expect(await inviteStatus(t, inv)).toBe('pending_invitee');
    expect((await anonRowsOf(t, g.groupId)).anon_groups).toBe(1);
  });

  it('lời mời của nhóm khác dùng với mã nhóm này → 404 (AP-AD-06)', async () => {
    const g = await createAnonGroup(t, a);
    const h = await createAnonGroup(t, a, 'Nhóm H');
    const invH = await inviteAs(t, a, h.groupId, b.id);
    for (const r of [
      await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${invH}/approve`),
      await http(t, a).post(`/api/anon-groups/${g.groupId}/invites/${invH}/reject`),
      await http(t, a).del(`/api/anon-groups/${g.groupId}/invites/${invH}`),
    ]) {
      expect(r.status).toBe(404);
      expect(r.body.error.code).toBe('CONVERSATION_NOT_FOUND');
    }
    expect(await inviteStatus(t, invH)).toBe('pending_invitee');
  });
});
