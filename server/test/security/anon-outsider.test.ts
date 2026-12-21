/**
 * GR-AD-01 / T-AD-51: người ngoài, người chưa đồng ý lời mời, người bị xóa, người đã rời, nhóm đã giải tán,
 * nhóm không tồn tại, mã sai dạng; `:inviteId`, `:msgId`, `:alias` không thuộc nhóm → MỌI API B3–B16 trả 404 CONVERSATION_NOT_FOUND với thân phản hồi
 * GIỐNG HỆT nhau; không ai nhận 403 hay 409; người ngoài không nhận sự kiện của nhóm.
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AnonSendAck } from '@chat/shared';
import { userA, userB, userC, userD, userE, type TestUser } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { emitWithAck, sleep } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import { addToGroup, anonMessageIds, createAnonGroup, inviteAs, postAnon, recordAnonEvents } from '../helpers/anon';

/** Người thứ sáu (dữ liệu giả) – người đã rời nhóm */
const userF: TestUser = { username: 'phuong.do', password: 'matkhau987', displayName: 'Phương Đỗ' };

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person, e: Person, f: Person;

beforeEach(async () => {
  t = await startTestServer();
  [a, b, c, d, e, f] = await people(t, [userA, userB, userC, userD, userE, userF]);
});
afterEach(async () => {
  await t.close();
});

/** Mọi điểm vào có `:id` (B3 đến B16); `sub` là `:inviteId`, `:msgId`, `:alias` dùng cho các API có tham số con */
function groupCalls(p: Person, gid: number | string, sub: { invite: number | string; msg: number | string; alias: string }) {
  const h = http(t, p);
  return [
    ['B3', () => h.get(`/api/anon-groups/${gid}`)],
    ['B4', () => h.del(`/api/anon-groups/${gid}`)],
    ['B5', () => h.get(`/api/anon-groups/${gid}/messages`)],
    ['B6', () => h.post(`/api/anon-groups/${gid}/messages`, { content: 'xin chào', clientMsgId: randomUUID() })],
    ['B7', () => h.del(`/api/anon-groups/${gid}/messages/${sub.msg}`)],
    ['B8', () => h.del(`/api/anon-groups/${gid}/messages`)],
    ['B9', () => h.post(`/api/anon-groups/${gid}/invites`, { userId: a.id })],
    ['B10', () => h.get(`/api/anon-groups/${gid}/invites`)],
    ['B11', () => h.post(`/api/anon-groups/${gid}/invites/${sub.invite}/approve`)],
    ['B12', () => h.post(`/api/anon-groups/${gid}/invites/${sub.invite}/reject`)],
    ['B13', () => h.del(`/api/anon-groups/${gid}/invites/${sub.invite}`)],
    ['B14', () => h.del(`/api/anon-groups/${gid}/members/${sub.alias}`)],
    ['B15', () => h.post(`/api/anon-groups/${gid}/transfer-owner`, { alias: sub.alias, leave: true })],
    ['B16', () => h.post(`/api/anon-groups/${gid}/leave`)],
  ] as const;
}

/** Các API có tham số con mà trưởng nhóm gọi với tham số con không thuộc nhóm → 404 */
const SUB_PARAM_APIS = ['B7', 'B11', 'B12', 'B13', 'B14'];

describe('GR-AD-01: 404 giống hệt nhóm không tồn tại', () => {
  it('người ngoài E, người chưa đồng ý C, người bị xóa D, người đã rời F, nhóm không tồn tại, mã sai dạng, nhóm đã giải tán: mọi API B3–B16 → cùng một thân 404', async () => {
    const g = await createAnonGroup(t, a);
    const base = `/api/anon-groups/${g.groupId}`;
    const bAlias = (await addToGroup(t, a, g.groupId, b)).myAlias;
    const dAlias = (await addToGroup(t, a, g.groupId, d)).myAlias;
    await addToGroup(t, a, g.groupId, f);
    const msg = (await postAnon(t, b, g.groupId, 'Tin của B')).body.message.id as number;
    expect((await http(t, a).del(`${base}/members/${dAlias.code}`)).status).toBe(204); // D bị xóa
    expect((await http(t, f).post(`${base}/leave`)).status).toBe(204); // F đã rời
    const cInvite = await inviteAs(t, a, g.groupId, c.id); // C chưa đồng ý
    const h = await createAnonGroup(t, a, 'Nhóm H');
    const hMsg = (await postAnon(t, a, h.groupId, 'Tin nhóm H')).body.message.id as number;
    expect((await http(t, a).del(`/api/anon-groups/${h.groupId}`)).status).toBe(204); // H đã giải tán
    const k = await createAnonGroup(t, e, 'Nhóm K của E');
    const kMsg = (await postAnon(t, e, k.groupId, 'Tin nhóm K')).body.message.id as number;
    const kInvite = await inviteAs(t, e, k.groupId, c.id);

    const reference = (await http(t, e).get('/api/anon-groups/999999')).body;
    expect(reference.error).toMatchObject({ code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' });
    const before = await anonMessageIds(t, g.groupId);

    const sub = { invite: cInvite, msg, alias: bAlias.code };
    const cases: [string, Person, number | string][] = [
      ['người ngoài E', e, g.groupId],
      ['C chưa đồng ý', c, g.groupId],
      ['D đã bị xóa', d, g.groupId],
      ['F đã rời', f, g.groupId],
      ['nhóm không tồn tại', a, 999999],
      ['nhóm đã giải tán', a, h.groupId],
      ['mã nhóm sai dạng', a, 'abc'],
      ['mã nhóm 0', a, 0],
    ];
    for (const [who, p, gid] of cases) {
      for (const [api, call] of groupCalls(p, gid, gid === h.groupId ? { ...sub, msg: hMsg } : sub)) {
        const r = await call();
        expect(r.status, `${who} ${api}`).toBe(404);
        expect(r.body, `${who} ${api}`).toEqual(reference);
      }
    }
    // Trưởng nhóm, tham số con sai dạng, không tồn tại, hoặc thuộc nhóm khác → 404 cùng thân
    const subs = [
      { invite: 'abc', msg: 'abc', alias: 'KHONG-HOP-LE' },
      { invite: 999999, msg: 999999, alias: 'khong-co-qua-nay' },
      { invite: kInvite, msg: kMsg, alias: k.myAlias.code === bAlias.code || k.myAlias.code === g.myAlias.code ? 'khong-co-qua-nay' : k.myAlias.code },
    ];
    for (const s of subs) {
      for (const [api, call] of groupCalls(a, g.groupId, s).filter(([api]) => SUB_PARAM_APIS.includes(api))) {
        const r = await call();
        expect(r.status, `${api} ${JSON.stringify(s)}`).toBe(404);
        expect(r.body).toEqual(reference);
      }
    }
    // Dữ liệu của G và K không đổi
    expect((await http(t, a).get(base)).body.group.memberCount).toBe(2);
    expect(await anonMessageIds(t, g.groupId)).toEqual(before);
    expect(await anonMessageIds(t, k.groupId)).toContain(kMsg);
    expect((await http(t, c).get('/api/anon-invites')).body.items.map((x: { id: number }) => x.id).sort()).toEqual(
      [cInvite, kInvite].sort((x, y) => x - y),
    );
  });

  it('người bị xóa và người đã rời gửi qua anon:send → ack CONVERSATION_NOT_FOUND, không lưu tin', async () => {
    const pool = socketPool(t);
    try {
      const g = await createAnonGroup(t, a);
      const base = `/api/anon-groups/${g.groupId}`;
      const dAlias = (await addToGroup(t, a, g.groupId, d)).myAlias;
      await addToGroup(t, a, g.groupId, f);
      await http(t, a).del(`${base}/members/${dAlias.code}`);
      await http(t, f).post(`${base}/leave`);
      const before = await anonMessageIds(t, g.groupId);
      for (const p of [d, f]) {
        const s = await pool.connect(p);
        const ack = await emitWithAck<AnonSendAck>(s, 'anon:send', { groupId: g.groupId, content: 'còn đây', clientMsgId: randomUUID() });
        expect(ack).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
      }
      expect(await anonMessageIds(t, g.groupId)).toEqual(before);
    } finally {
      pool.closeAll();
    }
  });

  it('người ngoài không nhận bất kỳ sự kiện anon:* nào của nhóm', async () => {
    const pool = socketPool(t);
    try {
      const outsiderEvents = recordAnonEvents(await pool.connect(e));
      const g = await createAnonGroup(t, a);
      await addToGroup(t, a, g.groupId, b);
      await addToGroup(t, a, g.groupId, c);
      const base = `/api/anon-groups/${g.groupId}`;
      const m = (await postAnon(t, b, g.groupId, 'Tin')).body.message.id as number;
      await http(t, b).post(`${base}/invites`, { userId: d.id });
      await http(t, a).del(`${base}/messages/${m}`);
      await http(t, a).del(`${base}/messages`);
      const cAlias = (await http(t, c).get(base)).body.myAlias.code as string;
      await http(t, a).del(`${base}/members/${cAlias}`);
      const bAlias = (await http(t, b).get(base)).body.myAlias.code as string;
      await http(t, a).post(`${base}/transfer-owner`, { alias: bAlias, leave: false });
      await http(t, a).post(`${base}/leave`);
      await http(t, b).del(base);
      await sleep(150);
      expect(outsiderEvents).toEqual([]);
    } finally {
      pool.closeAll();
    }
  });
});
