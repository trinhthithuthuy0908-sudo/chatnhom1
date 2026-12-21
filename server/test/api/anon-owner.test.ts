/**
 * AD-05, AD-06 – quyền trưởng nhóm; rời nhóm; chuyển quyền (LLD 3.14.4, 3.14.5, 3.14.9.6, 3.14.9.7;
 * 11-test-cases mục 3.9):
 * - R-AD-24 (B7 xóa một tin), R-AD-25 (B8 xóa toàn bộ hội thoại → còn đúng 1 tin hệ thống).
 * - T-AD-40, T-AD-41 (B14 xóa thành viên: mất quyền ngay, không nhận thêm sự kiện; tin cũ giữ biệt danh cũ).
 * - T-AD-42 (câu tin hệ thống S-AD-02..05, chỉ biệt danh, cũng hết hạn sau 15 phút).
 * - T-AD-43 (B16 thành viên thường rời nhóm), T-AD-50 (thành viên thường gọi chức năng trưởng nhóm → 403;
 *   trưởng nhóm gọi B16 → 403 ANON_OWNER_MUST_TRANSFER).
 * - T-AD-44, T-AD-45, T-AD-48, T-AD-49 (B15 chuyển quyền leave=true/false: đúng 1 trưởng nhóm; pending_owner
 *   sang trưởng nhóm mới; chỉ người nhận quyền nhận anon:owner_granted; người nhận không hợp lệ → 400, giữ nguyên).
 * - R-AD-14: quét danh tính trên mọi phản hồi và sự kiện mới.
 * Đồng hồ giả của máy chủ (t.setNow – ctx.clock).
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Socket } from 'socket.io-client';
import {
  ANON_MESSAGE_TTL_SECONDS_DEFAULT,
  aliasLabel,
  type AnonAlias,
  type AnonMemberChangedPayload,
  type AnonMessageDTO,
  type AnonMessageNewPayload,
  type AnonSendAck,
} from '@chat/shared';
import { userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { emitWithAck, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  addToGroup,
  anonMessageIds,
  createAnonGroup,
  expectNoIdentity,
  identityStrings,
  OWNER_INVITE_ALLOW,
  postAnon,
  recordAnonEvents,
  type RecordedEvent,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userD, userE] as const;
const FORBIDDEN = identityStrings(ALL);
const T0 = new Date('2026-11-15T10:00:00.000Z');
const TTL_MS = ANON_MESSAGE_TTL_SECONDS_DEFAULT * 1000;

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person, e: Person;
let pool: ReturnType<typeof socketPool>;
let now: Date;

beforeEach(async () => {
  t = await startTestServer();
  now = T0;
  t.setNow(() => now);
  [a, b, c, d, e] = await people(t, ALL);
  pool = socketPool(t);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

/** G: A (trưởng nhóm), B, C */
async function groupABC(name = 'Hội trà chiều') {
  const g = await createAnonGroup(t, a, name);
  const bAlias = (await addToGroup(t, a, g.groupId, b)).myAlias;
  const cAlias = (await addToGroup(t, a, g.groupId, c)).myAlias;
  return { gid: g.groupId, aAlias: g.myAlias, bAlias, cAlias, base: `/api/anon-groups/${g.groupId}` };
}

const items = async (p: Person, gid: number): Promise<AnonMessageDTO[]> =>
  (await http(t, p).get(`/api/anon-groups/${gid}/messages`)).body.items;

const systemTexts = async (gid: number) =>
  (
    await t.query<{ content: string }>("SELECT content FROM anon_messages WHERE group_id = ? AND type = 'system' ORDER BY id", [
      gid,
    ])
  ).map((r) => r.content);

const roles = async (gid: number) =>
  (await t.query<{ user_id: number; role: string }>('SELECT user_id, role FROM anon_members WHERE group_id = ? ORDER BY user_id', [gid])).map(
    (r) => ({ userId: Number(r.user_id), role: r.role }),
  );

const owners = async (gid: number) => (await roles(gid)).filter((r) => r.role === 'owner').map((r) => r.userId);

/** Thân 404 tham chiếu: nhóm không tồn tại */
const notFoundBody = async () => (await http(t, e).get('/api/anon-groups/999999')).body;

const eventsOf = (list: RecordedEvent[], name: string) => list.filter((x) => x.event === name).map((x) => x.payload);

function expectEventsClean(all: Map<string, RecordedEvent[]>) {
  for (const [who, list] of all) for (const ev of list) expectNoIdentity(ev.payload, FORBIDDEN, { label: `${who} ← ${ev.event}` });
}

// ======================================================================
describe('B7 – T-AD-38 / R-AD-24: trưởng nhóm xóa một tin, biến mất ngay ở mọi thành viên', () => {
  it('A xóa tin của B → 204; A, B (2 tab), C nhận anon:message_deleted; E không nhận; tin bị xóa khỏi CSDL và B5', async () => {
    const { gid, base } = await groupABC();
    const msg = (await postAnon(t, b, gid, 'Tin của B')).body.message as AnonMessageDTO;
    const keep = (await postAnon(t, c, gid, 'Tin của C')).body.message as AnonMessageDTO;

    const sockets = { A: await pool.connect(a), B1: await pool.connect(b), B2: await pool.connect(b), C: await pool.connect(c), E: await pool.connect(e) };
    const rec = new Map(Object.entries(sockets).map(([k, s]) => [k, recordAnonEvents(s)]));
    const waits = [sockets.A, sockets.B1, sockets.B2, sockets.C].map((s) => waitFor(s, 'anon:message_deleted'));

    const r = await http(t, a).del(`${base}/messages/${msg.id}`);
    expect(r.status).toBe(204);
    for (const p of await Promise.all(waits)) expect(p).toEqual({ groupId: gid, messageId: msg.id });
    await sleep(100);
    expect(rec.get('E')).toEqual([]);
    expectEventsClean(rec);

    expect(await anonMessageIds(t, gid)).not.toContain(msg.id);
    for (const p of [a, b, c]) expect((await items(p, gid)).map((m) => m.id)).not.toContain(msg.id);
    expect((await items(c, gid)).map((m) => m.id)).toContain(keep.id);
  });

  it('trưởng nhóm xóa được cả tin hệ thống; tin đã xóa, tin của nhóm khác, tin hết hạn, mã sai dạng → 404 giống hệt nhóm không tồn tại', async () => {
    const { gid, base } = await groupABC();
    const sys = (await items(a, gid)).find((m) => m.type === 'system')!;
    expect((await http(t, a).del(`${base}/messages/${sys.id}`)).status).toBe(204);

    const ref = await notFoundBody();
    const again = await http(t, a).del(`${base}/messages/${sys.id}`);
    expect(again.status).toBe(404);
    expect(again.body).toEqual(ref);

    const h = await createAnonGroup(t, a, 'Nhóm H');
    const other = (await postAnon(t, a, h.groupId, 'Tin nhóm H')).body.message as AnonMessageDTO;
    const cross = await http(t, a).del(`${base}/messages/${other.id}`);
    expect(cross.status).toBe(404);
    expect(cross.body).toEqual(ref);
    expect(await anonMessageIds(t, h.groupId)).toContain(other.id);

    for (const bad of ['abc', '0', '-1']) {
      const r = await http(t, a).del(`${base}/messages/${bad}`);
      expect(r.status, bad).toBe(404);
      expect(r.body).toEqual(ref);
    }

    const old = (await postAnon(t, b, gid, 'Sắp hết hạn')).body.message as AnonMessageDTO;
    now = new Date(T0.getTime() + TTL_MS);
    const expired = await http(t, a).del(`${base}/messages/${old.id}`);
    expect(expired.status).toBe(404);
    expect(expired.body).toEqual(ref);
  });
});

// ======================================================================
describe('B8 – T-AD-39 / R-AD-25: xóa toàn bộ hội thoại', () => {
  it('xóa mọi tin kể cả tin hệ thống, còn ĐÚNG 1 tin hệ thống S-AD-05; mọi thành viên nhận messages_cleared rồi message_new', async () => {
    const { gid, base } = await groupABC();
    await postAnon(t, b, gid, 'Một');
    await postAnon(t, c, gid, 'Hai');
    await postAnon(t, a, gid, 'Ba');
    expect((await anonMessageIds(t, gid)).length).toBeGreaterThanOrEqual(5); // 2 tin "đã tham gia" + 3 tin

    const sa = await pool.connect(a);
    const sb = await pool.connect(b);
    const sc = await pool.connect(c);
    const se = await pool.connect(e);
    const rec = new Map([
      ['A', recordAnonEvents(sa)],
      ['B', recordAnonEvents(sb)],
      ['C', recordAnonEvents(sc)],
      ['E', recordAnonEvents(se)],
    ]);
    const waits = [sa, sb, sc].map((s) => waitFor<AnonMessageNewPayload>(s, 'anon:message_new'));

    expect((await http(t, a).del(`${base}/messages`)).status).toBe(204);
    await Promise.all(waits);
    await sleep(50);

    const rows = await t.query<{ type: string; content: string }>('SELECT type, content FROM anon_messages WHERE group_id = ?', [gid]);
    expect(rows).toEqual([{ type: 'system', content: 'Trưởng nhóm đã xóa lịch sử trò chuyện' }]);
    for (const p of [a, b, c]) {
      const list = await items(p, gid);
      expect(list).toHaveLength(1);
      expect(list[0]).toMatchObject({ type: 'system', content: 'Trưởng nhóm đã xóa lịch sử trò chuyện', alias: null, mine: false });
    }
    for (const who of ['A', 'B', 'C']) {
      const list = rec.get(who)!;
      expect(list.map((x) => x.event), who).toEqual(['anon:messages_cleared', 'anon:message_new']);
      expect(list[0]!.payload).toEqual({ groupId: gid });
      expect((list[1]!.payload as AnonMessageNewPayload).message.content).toBe('Trưởng nhóm đã xóa lịch sử trò chuyện');
    }
    expect(rec.get('E')).toEqual([]);
    expectEventsClean(rec);
  });
});

// ======================================================================
describe('B14 – T-AD-40, T-AD-41 / R-AD-26, R-AD-26a: xóa thành viên', () => {
  it('C mất quyền ngay: chỉ C nhận anon:removed; mọi API và anon:send của C → 404; C không nhận thêm sự kiện; tin cũ của C giữ biệt danh cũ', async () => {
    const { gid, base, cAlias } = await groupABC();
    const cMsg = (await postAnon(t, c, gid, 'Tin của C trước khi bị xóa')).body.message as AnonMessageDTO;

    const sa = await pool.connect(a);
    const sb = await pool.connect(b);
    const sc1 = await pool.connect(c);
    const sc2 = await pool.connect(c);
    const rec = new Map([
      ['A', recordAnonEvents(sa)],
      ['B', recordAnonEvents(sb)],
      ['C1', recordAnonEvents(sc1)],
      ['C2', recordAnonEvents(sc2)],
    ]);
    const cWaits = [sc1, sc2].map((s) => waitFor(s, 'anon:removed'));
    const bMembers = waitFor<AnonMemberChangedPayload>(sb, 'anon:member_changed');

    const r = await http(t, a).del(`${base}/members/${cAlias.code}`);
    expect(r.status).toBe(204);
    for (const p of await Promise.all(cWaits)) expect(p).toEqual({ groupId: gid, reason: 'removed' });
    const members = await bMembers;
    expect(members.memberCount).toBe(2);
    expect(members.aliases.map((x) => x.code)).not.toContain(cAlias.code);
    await sleep(50);

    // Chỉ C nhận anon:removed; C không nhận tin hệ thống, member_changed
    expect(eventsOf(rec.get('A')!, 'anon:removed')).toEqual([]);
    expect(eventsOf(rec.get('B')!, 'anon:removed')).toEqual([]);
    for (const k of ['C1', 'C2']) expect(rec.get(k)!.map((x) => x.event)).toEqual(['anon:removed']);
    const sysToB = eventsOf(rec.get('B')!, 'anon:message_new') as AnonMessageNewPayload[];
    expect(sysToB.map((x) => x.message.content)).toEqual([`${aliasLabel(cAlias)} đã bị xóa khỏi nhóm`]);

    // Mọi API của G với C → 404 giống hệt nhóm không tồn tại
    const ref = await notFoundBody();
    const hc = http(t, c);
    const calls = [
      hc.get(base),
      hc.get(`${base}/messages`),
      hc.post(`${base}/messages`, { content: 'Còn ai không?', clientMsgId: randomUUID() }),
      hc.del(`${base}/messages/${cMsg.id}`),
      hc.post(`${base}/leave`),
      hc.post(`${base}/invites`, { userId: d.id }),
    ];
    for (const call of calls) {
      const res = await call;
      expect(res.status).toBe(404);
      expect(res.body).toEqual(ref);
    }
    const ack = await emitWithAck<AnonSendAck>(sc1, 'anon:send', { groupId: gid, content: 'socket', clientMsgId: randomUUID() });
    expect(ack).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
    expect((await hc.get('/api/anon-groups')).body.items).toEqual([]);

    // B gửi tin mới → C không nhận gì thêm
    await postAnon(t, b, gid, 'Tin sau khi C bị xóa');
    await sleep(100);
    for (const k of ['C1', 'C2']) expect(rec.get(k)!.map((x) => x.event)).toEqual(['anon:removed']);

    // Tin cũ của C vẫn còn với biệt danh cũ cho tới khi hết hạn
    for (const p of [a, b]) {
      const old = (await items(p, gid)).find((m) => m.id === cMsg.id);
      expect(old).toMatchObject({ alias: cAlias, mine: false, content: 'Tin của C trước khi bị xóa' });
    }
    now = new Date(T0.getTime() + TTL_MS);
    expect((await items(a, gid)).map((m) => m.id)).not.toContain(cMsg.id);
    expectEventsClean(rec);
  });

  it('T-AD-41: xóa chính mình → 403 ANON_OWNER_MUST_TRANSFER; biệt danh không thuộc nhóm, của nhóm khác, sai mẫu, đã rời → 404 cùng thân', async () => {
    const { gid, base, aAlias, bAlias, cAlias } = await groupABC();
    const self = await http(t, a).del(`${base}/members/${aAlias.code}`);
    expect(self.status).toBe(403);
    expect(self.body.error).toMatchObject({ code: 'ANON_OWNER_MUST_TRANSFER', messageKey: 'E-AD06-01' });

    const h = await createAnonGroup(t, d, 'Nhóm H của D');
    const ref = await notFoundBody();
    // Loại cả biệt danh của B: nếu D trùng quả với B, lệnh xóa sẽ trúng B (204) thay vì 404
    const used = new Set([aAlias.code, bAlias.code, cAlias.code]);
    const foreign = used.has(h.myAlias.code) ? 'khong-co-qua-nay' : h.myAlias.code;
    for (const alias of ['khong-co-qua-nay', foreign, 'XOAI', 'xo%20ai', 'a'.repeat(41)]) {
      const r = await http(t, a).del(`${base}/members/${alias}`);
      expect(r.status, alias).toBe(404);
      expect(r.body, alias).toEqual(ref);
    }
    expect((await http(t, c).post(`${base}/leave`)).status).toBe(204);
    const gone = await http(t, a).del(`${base}/members/${cAlias.code}`);
    expect(gone.status).toBe(404);
    expect(gone.body).toEqual(ref);
    expect((await roles(gid)).length).toBe(2);
  });
});

// ======================================================================
describe('B16 – T-AD-43 / R-AD-28: thành viên thường rời nhóm', () => {
  it('B rời: 204; cả 2 tab của B nhận anon:removed (left); A, C thấy "{biệt danh B} đã rời nhóm"; B mất quyền', async () => {
    const { gid, base, bAlias } = await groupABC();
    const sb1 = await pool.connect(b);
    const sb2 = await pool.connect(b);
    const sc = await pool.connect(c);
    const bWaits = [sb1, sb2].map((s) => waitFor(s, 'anon:removed'));
    const cSys = waitFor<AnonMessageNewPayload>(sc, 'anon:message_new');
    const cMem = waitFor<AnonMemberChangedPayload>(sc, 'anon:member_changed');

    expect((await http(t, b).post(`${base}/leave`)).status).toBe(204);
    for (const p of await Promise.all(bWaits)) expect(p).toEqual({ groupId: gid, reason: 'left' });
    expect((await cSys).message).toMatchObject({ type: 'system', content: `${aliasLabel(bAlias)} đã rời nhóm`, alias: null });
    expect((await cMem).memberCount).toBe(2);

    const ref = await notFoundBody();
    const r = await http(t, b).get(base);
    expect(r.status).toBe(404);
    expect(r.body).toEqual(ref);
    expect((await http(t, b).get('/api/anon-groups')).body.items).toEqual([]);
    // Biệt danh của B không bị cấp lại cho người khác (R-AD-12)
    const used = await t.query<{ alias_code: string }>('SELECT alias_code FROM anon_used_aliases WHERE group_id = ?', [gid]);
    expect(used.map((x) => x.alias_code)).toContain(bAlias.code);
  });
});

// ======================================================================
describe('T-AD-50, T-AD-38 (bước 2) / R-AD-33, R-AD-24, GR-AD-02: thành viên thường không dùng được chức năng trưởng nhóm; trưởng nhóm không rời thường', () => {
  it('B gọi B4, B7, B8, B10, B14, B15 → 403 ANON_NOT_OWNER, dữ liệu không đổi; A gọi B16 → 403 ANON_OWNER_MUST_TRANSFER', async () => {
    const { gid, base, aAlias, cAlias } = await groupABC();
    const cMsg = (await postAnon(t, c, gid, 'Tin của C')).body.message as AnonMessageDTO;
    const before = { ids: await anonMessageIds(t, gid), roles: await roles(gid) };

    const hb = http(t, b);
    const calls: [string, () => PromiseLike<{ status: number; body: { error?: unknown } }>][] = [
      ['B4', () => hb.del(base)],
      ['B7', () => hb.del(`${base}/messages/${cMsg.id}`)],
      ['B8', () => hb.del(`${base}/messages`)],
      ['B10', () => hb.get(`${base}/invites`)],
      ['B14', () => hb.del(`${base}/members/${cAlias.code}`)],
      ['B15 leave=true', () => hb.post(`${base}/transfer-owner`, { alias: cAlias.code, leave: true })],
      ['B15 leave=false', () => hb.post(`${base}/transfer-owner`, { alias: aAlias.code, leave: false })],
    ];
    for (const [api, call] of calls) {
      const r = await call();
      expect(r.status, api).toBe(403);
      expect(r.body.error, api).toMatchObject({ code: 'ANON_NOT_OWNER', messageKey: 'E-AD05-01' });
    }
    const leave = await http(t, a).post(`${base}/leave`);
    expect(leave.status).toBe(403);
    expect(leave.body.error).toMatchObject({ code: 'ANON_OWNER_MUST_TRANSFER', messageKey: 'E-AD06-01' });

    expect(await anonMessageIds(t, gid)).toEqual(before.ids);
    expect(await roles(gid)).toEqual(before.roles);
    expect(await owners(gid)).toEqual([a.id]);
  });
});

// ======================================================================
describe('B15 – chuyển quyền (R-AD-29a, R-AD-31, R-AD-32)', () => {
  /** Mở socket cho A, B, C, E và ghi mọi sự kiện */
  async function listen() {
    const s: Record<'A' | 'B' | 'C' | 'E', Socket> = {
      A: await pool.connect(a),
      B: await pool.connect(b),
      C: await pool.connect(c),
      E: await pool.connect(e),
    };
    const rec = new Map(Object.entries(s).map(([k, v]) => [k, recordAnonEvents(v)]));
    return { s, rec };
  }

  it('T-AD-44, T-AD-49 leave=true: A rời; đúng 1 trưởng nhóm là B; pending_owner sang B; CHỈ B nhận anon:owner_granted; C không biết ai nhận quyền', async () => {
    const { gid, base, aAlias, bAlias } = await groupABC();
    // C đề xuất D → yêu cầu pending_owner chờ trưởng nhóm duyệt
    expect((await http(t, c).post(`${base}/invites`, { userId: d.id })).status).toBe(202);
    const { s, rec } = await listen();
    const granted = waitFor(s.B, 'anon:owner_granted');
    const aRemoved = waitFor(s.A, 'anon:removed');
    const cMem = waitFor<AnonMemberChangedPayload>(s.C, 'anon:member_changed');

    const r = await http(t, a).post(`${base}/transfer-owner`, { alias: bAlias.code, leave: true });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ left: true });
    expect(await granted).toEqual({ groupId: gid });
    expect(await aRemoved).toEqual({ groupId: gid, reason: 'left' });
    const members = await cMem;
    expect(members).toEqual({ groupId: gid, aliases: expect.any(Array), memberCount: 2 });
    expect(members.aliases.map((x: AnonAlias) => x.code)).not.toContain(aAlias.code);
    await sleep(100);

    // Sau giao dịch: đúng 1 trưởng nhóm, là B; A không còn trong nhóm
    expect(await owners(gid)).toEqual([b.id]);
    expect((await roles(gid)).map((x) => x.userId)).not.toContain(a.id);

    // Chỉ B nhận anon:owner_granted
    expect(eventsOf(rec.get('B')!, 'anon:owner_granted')).toEqual([{ groupId: gid }]);
    for (const k of ['A', 'C', 'E']) expect(eventsOf(rec.get(k)!, 'anon:owner_granted'), k).toEqual([]);
    // C chỉ thấy 2 tin hệ thống, không có gì cho biết ai là trưởng nhóm mới
    const cTexts = (eventsOf(rec.get('C')!, 'anon:message_new') as AnonMessageNewPayload[]).map((x) => x.message.content);
    expect(cTexts).toEqual(['Trưởng nhóm đã được chuyển giao', `${aliasLabel(aAlias)} đã rời nhóm`]);
    expect([...new Set(rec.get('C')!.map((x) => x.event))].sort()).toEqual(['anon:member_changed', 'anon:message_new']);
    expect(rec.get('E')).toEqual([]);
    expect(await systemTexts(gid)).toEqual(
      expect.arrayContaining(['Trưởng nhóm đã được chuyển giao', `${aliasLabel(aAlias)} đã rời nhóm`]),
    );

    // B có quyền trưởng nhóm, thấy yêu cầu pending_owner; C vẫn là thành viên thường
    const bDetail = (await http(t, b).get(base)).body;
    expect(bDetail).toMatchObject({ myRole: 'owner', myAlias: bAlias, pendingCount: 1 });
    const bInvites = await http(t, b).get(`${base}/invites`);
    expect(bInvites.status).toBe(200);
    expect(bInvites.body.items).toEqual([expect.objectContaining({ status: 'pending_owner' })]);
    expectNoIdentity(bInvites.body, FORBIDDEN, { allow: OWNER_INVITE_ALLOW, label: 'B10 B' });
    const approve = await http(t, b).post(`${base}/invites/${bInvites.body.items[0].id}/approve`);
    expect(approve.status).toBe(200);
    const cDetail = (await http(t, c).get(base)).body;
    expect(cDetail.myRole).toBe('member');
    expect(cDetail).not.toHaveProperty('pendingCount');

    // A mất quyền
    const ref = await notFoundBody();
    const aGet = await http(t, a).get(base);
    expect(aGet.status).toBe(404);
    expect(aGet.body).toEqual(ref);

    expectNoIdentity(r.body, FORBIDDEN, { label: 'B15' });
    expectNoIdentity(cDetail, FORBIDDEN, { label: 'B3 C' });
    expectEventsClean(rec);
  });

  it('T-AD-21, T-AD-48, T-AD-49 leave=false: A thành thành viên thường, A và B giữ nguyên biệt danh; đúng 1 trưởng nhóm; chỉ B nhận owner_granted; chỉ 1 tin S-AD-04', async () => {
    const { gid, base, aAlias, bAlias } = await groupABC();
    const sysBefore = await systemTexts(gid);
    const { s, rec } = await listen();
    const granted = waitFor(s.B, 'anon:owner_granted');
    const aMem = waitFor<AnonMemberChangedPayload>(s.A, 'anon:member_changed');

    const r = await http(t, a).post(`${base}/transfer-owner`, { alias: bAlias.code, leave: false });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ left: false, myRole: 'member' });
    expect(await granted).toEqual({ groupId: gid });
    expect((await aMem).memberCount).toBe(3);
    await sleep(100);

    expect(await owners(gid)).toEqual([b.id]);
    expect(await systemTexts(gid)).toEqual([...sysBefore, 'Trưởng nhóm đã được chuyển giao']);
    for (const k of ['A', 'C', 'E']) expect(eventsOf(rec.get(k)!, 'anon:owner_granted'), k).toEqual([]);
    for (const k of ['A', 'B', 'C']) expect(eventsOf(rec.get(k)!, 'anon:removed'), k).toEqual([]);
    for (const k of ['A', 'C']) {
      expect((eventsOf(rec.get(k)!, 'anon:message_new') as AnonMessageNewPayload[]).map((x) => x.message.content), k).toEqual([
        'Trưởng nhóm đã được chuyển giao',
      ]);
    }

    const aDetail = (await http(t, a).get(base)).body;
    expect(aDetail).toMatchObject({ myRole: 'member', myAlias: aAlias });
    expect(aDetail).not.toHaveProperty('pendingCount');
    // T-AD-21 / R-AD-12: đổi vai trò không đổi biệt danh – cả người trao và người nhận quyền
    expect((await http(t, b).get(base)).body).toMatchObject({ myRole: 'owner', myAlias: bAlias });
    const codes = new Map(
      (await t.query<{ user_id: number; alias_code: string }>('SELECT user_id, alias_code FROM anon_members WHERE group_id = ?', [gid])).map(
        (r) => [Number(r.user_id), r.alias_code] as const,
      ),
    );
    expect([codes.get(a.id), codes.get(b.id)]).toEqual([aAlias.code, bAlias.code]);
    const aInvites = await http(t, a).get(`${base}/invites`);
    expect(aInvites.status).toBe(403);
    expect(aInvites.body.error.code).toBe('ANON_NOT_OWNER');
    expect((await http(t, a).post(`${base}/transfer-owner`, { alias: bAlias.code, leave: false })).status).toBe(403);
    // B (trưởng nhóm mới) dùng được chức năng trưởng nhóm, A thì rời nhóm thường được
    expect((await http(t, b).get(`${base}/invites`)).status).toBe(200);
    expect((await http(t, a).post(`${base}/leave`)).status).toBe(204);
    expect(await owners(gid)).toEqual([b.id]);
    expectEventsClean(rec);
  });

  it('T-AD-45 / AC-FRSAD06-7: người nhận vừa rời, chính mình, không tồn tại → 400 ANON_TRANSFER_TARGET_INVALID; A vẫn là trưởng nhóm; không có tin hệ thống mới', async () => {
    const { gid, base, aAlias, cAlias } = await groupABC();
    expect((await http(t, c).post(`${base}/leave`)).status).toBe(204);
    const before = { sys: await systemTexts(gid), roles: await roles(gid) };
    const sb = await pool.connect(b);
    const bRec = recordAnonEvents(sb);

    for (const leave of [true, false]) {
      for (const alias of [cAlias.code, aAlias.code, 'khong-co-qua-nay']) {
        const r = await http(t, a).post(`${base}/transfer-owner`, { alias, leave });
        expect(r.status, `${alias} ${leave}`).toBe(400);
        expect(r.body.error).toMatchObject({ code: 'ANON_TRANSFER_TARGET_INVALID', messageKey: 'E-AD06-02' });
      }
    }
    await sleep(100);
    expect(await owners(gid)).toEqual([a.id]);
    expect(await roles(gid)).toEqual(before.roles);
    expect(await systemTexts(gid)).toEqual(before.sys);
    expect(bRec).toEqual([]);

    // Thân sai kiểu → 400 VALIDATION_ERROR
    for (const body of [{}, { alias: cAlias.code }, { alias: 'XOAI', leave: true }, { alias: cAlias.code, leave: 'yes' }]) {
      const r = await http(t, a).post(`${base}/transfer-owner`, body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(r.body.error.code).toBe('VALIDATION_ERROR');
    }
    expect(await owners(gid)).toEqual([a.id]);
  });
});

// ======================================================================
describe('T-AD-42 / R-AD-27: câu tin hệ thống chỉ có biệt danh, cũng hết hạn sau 15 phút', () => {
  it('vào nhóm, rời, bị xóa, chuyển quyền, xóa toàn bộ: đúng mẫu S-AD-01..05; không có tên tài khoản; expiresAt = createdAt + 900 giây', async () => {
    const g = await createAnonGroup(t, a);
    const base = `/api/anon-groups/${g.groupId}`;
    const bAlias = (await addToGroup(t, a, g.groupId, b)).myAlias;
    const cAlias = (await addToGroup(t, a, g.groupId, c)).myAlias;
    const dAlias = (await addToGroup(t, a, g.groupId, d)).myAlias;
    await http(t, c).post(`${base}/leave`);
    await http(t, a).del(`${base}/members/${dAlias.code}`);
    await http(t, a).post(`${base}/transfer-owner`, { alias: bAlias.code, leave: true });

    const list = (await items(b, g.groupId)).filter((m) => m.type === 'system');
    expect(list.map((m) => m.content)).toEqual([
      `${aliasLabel(bAlias)} đã tham gia nhóm`,
      `${aliasLabel(cAlias)} đã tham gia nhóm`,
      `${aliasLabel(dAlias)} đã tham gia nhóm`,
      `${aliasLabel(cAlias)} đã rời nhóm`,
      `${aliasLabel(dAlias)} đã bị xóa khỏi nhóm`,
      'Trưởng nhóm đã được chuyển giao',
      `${aliasLabel(g.myAlias)} đã rời nhóm`,
    ]);
    for (const m of list) {
      expect(Date.parse(m.expiresAt) - Date.parse(m.createdAt)).toBe(TTL_MS);
      expect(m.alias).toBeNull();
      expect(m.mine).toBe(false);
    }
    expectNoIdentity(list, FORBIDDEN, { label: 'tin hệ thống' });

    expect((await http(t, b).del(`${base}/messages`)).status).toBe(204);
    const after = await items(b, g.groupId);
    expect(after.map((m) => m.content)).toEqual(['Trưởng nhóm đã xóa lịch sử trò chuyện']);
    expect(Date.parse(after[0]!.expiresAt) - Date.parse(after[0]!.createdAt)).toBe(TTL_MS);

    now = new Date(T0.getTime() + TTL_MS);
    expect(await items(b, g.groupId)).toEqual([]);
    expect(await anonMessageIds(t, g.groupId)).toEqual([]);
  });
});
