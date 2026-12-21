/**
 * AD – nhóm ẩn danh: B1 tạo nhóm, B2 danh sách, B3 thông tin nhóm, B4 giải tán; biệt danh (AD-03).
 * T-AD-01, 02, 03, 04, 18 (phần nhóm 5 người), 19, 20 (tích hợp), 22, 23, 46 (giải tán), 52 (A9 không đổi).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  FRUIT_ALIASES,
  aliasFromCode,
  compareAliases,
  type AnonAlias,
  type AnonGroupDetail,
  type AnonGroupDissolvedPayload,
  type AnonMemberChangedPayload,
} from '@chat/shared';
import { userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { collect, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  ANON_TABLES,
  addToGroup,
  anonRowsOf,
  createAnonGroup,
  expectNoIdentity,
  identityStrings,
  inviteAs,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userD, userE] as const;
const FORBIDDEN = identityStrings(ALL);
const FRUIT_CODES = new Set(FRUIT_ALIASES.map((f) => f.code));

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person, e: Person;
let pool: ReturnType<typeof socketPool>;

beforeEach(async () => {
  t = await startTestServer();
  [a, b, c, d, e] = await people(t, ALL);
  pool = socketPool(t);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

const detail = async (p: Person, id: number) => http(t, p).get(`/api/anon-groups/${id}`);

describe('B1 POST /api/anon-groups (AD-01, R-AD-01, R-AD-11, R-AD-12a) – T-AD-01, T-AD-02', () => {
  it('tạo nhóm: tên bỏ khoảng trắng hai đầu; người tạo là trưởng nhóm; phản hồi có groupId và myAlias hợp lệ; không có tin hệ thống', async () => {
    const r = await http(t, a).post('/api/anon-groups', { name: '  Hội trà chiều  ' });
    expect(r.status).toBe(201);
    expect(Object.keys(r.body).sort()).toEqual(['groupId', 'groupName', 'myAlias']);
    expect(r.body.groupName).toBe('Hội trà chiều');
    const alias: AnonAlias = r.body.myAlias;
    expect(FRUIT_CODES.has(alias.code)).toBe(true);
    expect(alias).toEqual(aliasFromCode(alias.code));
    expectNoIdentity(r.body, FORBIDDEN, { label: 'B1' });

    const rows = await t.query<{ role: string; alias_code: string; user_id: number }>(
      'SELECT role, alias_code, user_id FROM anon_members WHERE group_id = ?',
      [r.body.groupId],
    );
    expect(rows.map((x) => ({ ...x, user_id: Number(x.user_id) }))).toEqual([
      { role: 'owner', alias_code: alias.code, user_id: a.id },
    ]);
    expect((await t.query('SELECT name FROM anon_groups'))[0]).toEqual({ name: 'Hội trà chiều' });
    expect(await anonRowsOf(t, r.body.groupId)).toMatchObject({ anon_used_aliases: 1, anon_messages: 0, anon_invites: 0 });

    // B3: myRole owner, myAlias trùng với biệt danh lúc tạo (R-AD-12a)
    const g = await detail(a, r.body.groupId);
    expect(g.status).toBe(200);
    expect(g.body).toMatchObject({ myRole: 'owner', myAlias: alias, pendingCount: 0, messageTtlSeconds: 900 });
    expect(g.body.group).toEqual({ id: r.body.groupId, name: 'Hội trà chiều', memberCount: 1, maxMembers: 50 });
    expectNoIdentity(g.body, FORBIDDEN, { label: 'B3 owner' });
  });

  it('tên rỗng / chỉ khoảng trắng / 101 ký tự / thiếu / sai kiểu → 400 GROUP_NAME_INVALID (E-NH01-01); 100 ký tự có dấu thì được', async () => {
    for (const body of [{ name: '' }, { name: '   ' }, { name: 'a'.repeat(101) }, {}, { name: 5 }]) {
      const r = await http(t, a).post('/api/anon-groups', body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(r.body.error).toMatchObject({ code: 'GROUP_NAME_INVALID', messageKey: 'E-NH01-01' });
    }
    expect(Number((await t.query<{ n: number }>('SELECT count(*) AS n FROM anon_groups'))[0]!.n)).toBe(0);
    expect((await http(t, a).post('/api/anon-groups', { name: 'ắ'.repeat(100) })).status).toBe(201);
  });

  it('chưa đăng nhập → 401', async () => {
    expect((await t.api().post('/api/anon-groups').send({ name: 'X' })).status).toBe(401);
    expect((await t.api().get('/api/anon-groups')).status).toBe(401);
    expect((await t.api().get('/api/anon-invites')).status).toBe(401);
  });

  it('T-AD-03: CSDL từ chối trưởng nhóm thứ hai (IX-AM3)', async () => {
    const g = await createAnonGroup(t, a);
    await t.query('INSERT INTO anon_used_aliases (group_id, alias_code) VALUES (?, ?)', [g.groupId, 'zz']);
    await expect(
      t.query(`INSERT INTO anon_members (group_id, user_id, role, alias_code, joined_at) VALUES (?, ?, 'owner', 'zz', ?)`, [
        g.groupId,
        b.id,
        new Date().toISOString(),
      ]),
    ).rejects.toThrow();
  });
});

describe('B2 GET /api/anon-groups (R-AD-02) – T-AD-04, T-AD-52', () => {
  it('chỉ thấy nhóm mình là thành viên, xếp theo tên nhóm; người chưa được mời thấy danh sách trống', async () => {
    const g1 = await createAnonGroup(t, a, 'Đội bóng');
    const g2 = await createAnonGroup(t, a, 'Câu lạc bộ sách');
    const g3 = await createAnonGroup(t, b, 'Nhóm của B');
    const ra = await http(t, a).get('/api/anon-groups');
    expect(ra.status).toBe(200);
    expect(ra.body.items.map((x: { name: string }) => x.name)).toEqual(['Câu lạc bộ sách', 'Đội bóng']);
    expect(ra.body.items[0]).toEqual({ id: g2.groupId, name: 'Câu lạc bộ sách', myRole: 'owner', myAlias: g2.myAlias });
    expectNoIdentity(ra.body, FORBIDDEN, { label: 'B2' });
    expect((await http(t, b).get('/api/anon-groups')).body.items.map((x: { id: number }) => x.id)).toEqual([g3.groupId]);
    expect((await http(t, c).get('/api/anon-groups')).body).toEqual({ items: [] });
    expect(g1.groupId).toBeGreaterThan(0);
  });

  it('BRD C-06: nhóm ẩn danh không xuất hiện trong A9, tổng chưa đọc không đổi', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const r = await http(t, b).get('/api/conversations');
    expect(r.body).toEqual({ items: [], totalUnread: 0 });
  });
});

describe('B3 GET /api/anon-groups/:id (AD-03) – T-AD-18, T-AD-22, T-AD-23', () => {
  it('nhóm 5 người: 5 biệt danh đôi một khác nhau, thuộc danh sách quả; danh sách xếp theo tên quả, không có vai trò hay danh tính', async () => {
    const g = await createAnonGroup(t, a);
    const joined = [];
    for (const p of [b, c, d, e]) joined.push(await addToGroup(t, a, g.groupId, p));
    const codes = [g.myAlias.code, ...joined.map((j) => j.myAlias.code)];
    expect(new Set(codes).size).toBe(5);
    for (const code of codes) expect(FRUIT_CODES.has(code)).toBe(true);

    const r = await detail(b, g.groupId);
    expect(r.status).toBe(200);
    const body = r.body as AnonGroupDetail;
    expect(body.myRole).toBe('member');
    expect(body.myAlias).toEqual(joined[0]!.myAlias);
    expect(body.pendingCount).toBeUndefined();
    expect(body.group.memberCount).toBe(5);
    expect(body.aliases.map((x) => x.code).sort()).toEqual([...codes].sort());
    expect(body.aliases).toEqual([...body.aliases].sort(compareAliases)); // R-AD-14a
    for (const x of body.aliases) expect(Object.keys(x).sort()).toEqual(['code', 'emoji', 'name']);
    expectNoIdentity(body, FORBIDDEN, { label: 'B3 member' });
    expect(typeof body.serverNow).toBe('string');
  });

  it('R-AD-12: rời nhóm (giả lập bằng repository) rồi vào lại → nhận quả mới; quả cũ vẫn ở danh sách đã dùng – T-AD-19', async () => {
    const g = await createAnonGroup(t, a);
    const first = await addToGroup(t, a, g.groupId, b);
    expect(await t.ctx.repos.anon.deleteMember(t.ctx.db, g.groupId, b.id)).toBe(1);
    expect((await detail(b, g.groupId)).status).toBe(404);

    const again = await addToGroup(t, a, g.groupId, b);
    expect(again.myAlias.code).not.toBe(first.myAlias.code);
    expect(again.myAlias.code).not.toBe(g.myAlias.code);
    const used = (await t.query<{ alias_code: string }>('SELECT alias_code FROM anon_used_aliases WHERE group_id = ?', [g.groupId])).map(
      (r) => r.alias_code,
    );
    expect(used.sort()).toEqual([g.myAlias.code, first.myAlias.code, again.myAlias.code].sort());
    // Người khác vào sau cũng không được cấp lại quả cũ
    const cJoined = await addToGroup(t, a, g.groupId, c);
    expect([g.myAlias.code, first.myAlias.code, again.myAlias.code]).not.toContain(cJoined.myAlias.code);
  });

  it('R-AD-11a: nhóm đã dùng hết danh sách quả → người mới nhận "<tên quả> 2", mã "<mã quả>-2" – T-AD-20 (tích hợp)', async () => {
    const g = await createAnonGroup(t, a);
    for (const f of FRUIT_ALIASES) {
      if (f.code === g.myAlias.code) continue;
      await t.query('INSERT INTO anon_used_aliases (group_id, alias_code) VALUES (?, ?)', [g.groupId, f.code]);
    }
    const j = await addToGroup(t, a, g.groupId, b);
    expect(j.myAlias.code).toMatch(/-2$/);
    const base = FRUIT_ALIASES.find((f) => `${f.code}-2` === j.myAlias.code)!;
    expect(j.myAlias).toEqual({ code: `${base.code}-2`, name: `${base.name} 2`, emoji: base.emoji });
  });
});

describe('B4 DELETE /api/anon-groups/:id – giải tán (R-AD-29b, R-AD-33) – T-AD-46, T-AD-50', () => {
  it('mọi thành viên nhận anon:group_dissolved; cả 5 bảng không còn dữ liệu của nhóm; mọi API của nhóm → 404', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    await addToGroup(t, a, g.groupId, c);
    const dInvite = await inviteAs(t, a, g.groupId, d.id); // lời mời chờ của D
    const other = await createAnonGroup(t, a, 'Nhóm khác'); // không bị ảnh hưởng
    expect(await anonRowsOf(t, g.groupId)).toEqual({
      anon_groups: 1,
      anon_members: 3,
      anon_used_aliases: 3,
      anon_invites: 3,
      anon_messages: 2, // 2 tin hệ thống "… đã tham gia nhóm" (R-AD-27)
    });

    const [sa, sb, sc, sd, se] = await Promise.all([a, b, c, d, e].map((p) => pool.connect(p)));
    const waits = [sa, sb, sc].map((s) => waitFor<AnonGroupDissolvedPayload>(s!, 'anon:group_dissolved'));
    const outsiders = [sd, se].map((s) => collect(s!, 'anon:group_dissolved'));

    const r = await http(t, a).del(`/api/anon-groups/${g.groupId}`);
    expect(r.status).toBe(204);
    for (const p of await Promise.all(waits)) {
      expect(p).toEqual({ groupId: g.groupId, groupName: 'Hội trà chiều' });
      expectNoIdentity(p, FORBIDDEN, { label: 'anon:group_dissolved' });
    }
    await sleep(150);
    for (const got of outsiders) expect(got).toEqual([]);

    for (const table of ANON_TABLES) expect((await anonRowsOf(t, g.groupId))[table], table).toBe(0);
    expect((await anonRowsOf(t, other.groupId)).anon_groups).toBe(1);

    const notFound = (await detail(b, g.groupId)).body;
    expect(notFound.error.code).toBe('CONVERSATION_NOT_FOUND');
    for (const p of [a, b, c]) {
      expect((await detail(p, g.groupId)).status).toBe(404);
      expect((await http(t, p).get('/api/anon-groups')).body.items.map((x: { id: number }) => x.id)).not.toContain(g.groupId);
    }
    expect((await http(t, a).del(`/api/anon-groups/${g.groupId}`)).status).toBe(404);
    // Lời mời chờ của D biến mất; đồng ý lời mời cũ → 404
    expect((await http(t, d).get('/api/anon-invites')).body).toEqual({ items: [] });
    expect((await http(t, d).post(`/api/anon-invites/${dInvite}/accept`)).status).toBe(404);
  });

  it('thành viên thường giải tán → 403 ANON_NOT_OWNER (E-AD05-01), dữ liệu không đổi', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const r = await http(t, b).del(`/api/anon-groups/${g.groupId}`);
    expect(r.status).toBe(403);
    expect(r.body.error).toMatchObject({ code: 'ANON_NOT_OWNER', messageKey: 'E-AD05-01' });
    expect((await anonRowsOf(t, g.groupId)).anon_members).toBe(2);
  });
});

describe('anon:member_changed khi có người vào nhóm (R-AD-13, R-AD-14a)', () => {
  it('mọi thành viên hiện tại (kể cả người mới) nhận danh sách biệt danh mới, không có vai trò hay danh tính', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const [sa, sb, sc, se] = await Promise.all([a, b, c, e].map((p) => pool.connect(p)));
    const waits = [sa, sb, sc].map((s) => waitFor<AnonMemberChangedPayload>(s!, 'anon:member_changed'));
    const outsider = collect(se!, 'anon:member_changed');
    const joined = await addToGroup(t, a, g.groupId, c);
    for (const p of await Promise.all(waits)) {
      expect(p.groupId).toBe(g.groupId);
      expect(p.memberCount).toBe(3);
      expect(p.aliases.map((x) => x.code)).toContain(joined.myAlias.code);
      expect(p.aliases).toEqual([...p.aliases].sort(compareAliases));
      expectNoIdentity(p, FORBIDDEN, { label: 'anon:member_changed' });
    }
    await sleep(100);
    expect(outsider).toEqual([]);
  });
});
