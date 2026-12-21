/**
 * T-AD-24 (toàn bộ) – R-AD-14 / NFR-14 / R-AD-27, và T-AD-25 – R-AD-15 / NFR-16.
 * Một kịch bản đi qua ĐỦ 19 API B1–B19, `anon:send` (ack thành công, trùng, lỗi), ĐỦ 9 sự kiện máy chủ → client
 * (gồm `anon:messages_expired` của lớp (b) – purgeExpired) và ĐỦ 5 mẫu tin hệ thống S-AD-01..05.
 * - Ghi MỌI phản hồi HTTP (kể cả phản hồi lỗi 4xx) và MỌI sự kiện `anon:*` của cả 5 người, rồi quét đệ quy bằng
 *   expectNoIdentity(). Ngoại lệ duy nhất: `invitee.displayName` ở B9/B10/B11 của trưởng nhóm (R-AD-08).
 * - B5 của TỪNG thành viên được gọi khi nhóm có đồng thời 5 loại tin hệ thống → quét cả tin hệ thống.
 * - Nhật ký máy chủ không chứa tên nhóm, nội dung tin, biệt danh, tên người dùng.
 * Đồng hồ giả của máy chủ (t.setNow – ctx.clock).
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import {
  ANON_MESSAGE_TTL_SECONDS_DEFAULT,
  aliasLabel,
  type AnonAlias,
  type AnonMessageDTO,
  type AnonSendAck,
} from '@chat/shared';
import { purgeExpired } from '../../src/modules/anon/purge';
import { userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { emitWithAck, sleep } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  OWNER_INVITE_ALLOW,
  expectNoIdentity,
  identityStrings,
  recordAnonEvents,
  type RecordedEvent,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userD, userE] as const;
const FORBIDDEN = identityStrings(ALL);
const GROUP_NAME = 'Hội trà chiều';
const T0 = new Date('2026-11-15T10:00:00.000Z');
const TTL_MS = ANON_MESSAGE_TTL_SECONDS_DEFAULT * 1000;

/** 9 sự kiện máy chủ → client của AD (LLD 3.14.5) */
const ALL_SERVER_EVENTS = [
  'anon:group_dissolved',
  'anon:invite_new',
  'anon:member_changed',
  'anon:message_deleted',
  'anon:message_new',
  'anon:messages_cleared',
  'anon:messages_expired',
  'anon:owner_granted',
  'anon:removed',
];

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

describe('T-AD-24, T-AD-25 (toàn bộ AD): quét danh tính trên 19 API, anon:send, 9 sự kiện, 5 mẫu tin hệ thống', () => {
  it('không phản hồi (kể cả lỗi), ack hay sự kiện nào chứa mã người dùng, tên đăng nhập, tên hiển thị của người khác; tin hệ thống chỉ có biệt danh', async () => {
    const sockets = new Map<Person, Socket>();
    const events = new Map<Person, RecordedEvent[]>();
    for (const p of [a, b, c, d, e]) {
      const s = await pool.connect(p);
      sockets.set(p, s);
      events.set(p, recordAnonEvents(s));
    }

    type Rec = { label: string; body: unknown; allow?: RegExp };
    const recorded: Rec[] = [];
    const apisCalled = new Set<string>();
    /** Gọi API, kiểm mã trạng thái mong đợi, ghi phản hồi để quét */
    const call = async (api: string, who: string, req: supertest.Test, status: number, allow?: RegExp) => {
      const res = await req;
      expect(res.status, `${api} ${who}: ${res.text}`).toBe(status);
      apisCalled.add(api);
      recorded.push({ label: `${api} ${who} (${status})`, body: res.body, allow });
      return res;
    };
    const send = async (p: Person, payload: unknown) => {
      const ack = await emitWithAck<AnonSendAck>(sockets.get(p)!, 'anon:send', payload);
      recorded.push({ label: `anon:send ${p.name}`, body: ack });
      return ack;
    };

    // ---- AD-01, AD-02, AD-03: tạo nhóm, mời, đề xuất, duyệt, từ chối, hủy, đồng ý, từ chối lời mời ----
    const created = await call('B1', 'A', http(t, a).post('/api/anon-groups', { name: GROUP_NAME }), 201);
    const gid = created.body.groupId as number;
    const g = `/api/anon-groups/${gid}`;
    const aliases: AnonAlias[] = [created.body.myAlias];

    const invB = await call('B9', 'A→B', http(t, a).post(`${g}/invites`, { userId: b.id }), 201, OWNER_INVITE_ALLOW);
    await call('B17', 'B', http(t, b).get('/api/anon-invites'), 200);
    aliases.push((await call('B18', 'B', http(t, b).post(`/api/anon-invites/${invB.body.invite.id}/accept`), 200)).body.myAlias);

    await call('B9', 'B đề xuất C', http(t, b).post(`${g}/invites`, { userId: c.id }), 202);
    await call('B9', 'B đề xuất A (đã là thành viên)', http(t, b).post(`${g}/invites`, { userId: a.id }), 202);
    const pend = await call('B10', 'A', http(t, a).get(`${g}/invites`), 200, OWNER_INVITE_ALLOW);
    const cInv = pend.body.items[0].id as number;
    await call('B11', 'A duyệt C', http(t, a).post(`${g}/invites/${cInv}/approve`), 200, OWNER_INVITE_ALLOW);
    aliases.push((await call('B18', 'C', http(t, c).post(`/api/anon-invites/${cInv}/accept`), 200)).body.myAlias);

    // Phản hồi lỗi cũng được quét: 409 đã là thành viên / đang có lời mời
    await call('B9', 'A→B lần 2', http(t, a).post(`${g}/invites`, { userId: b.id }), 409);
    const invD = await call('B9', 'A→D', http(t, a).post(`${g}/invites`, { userId: d.id }), 201, OWNER_INVITE_ALLOW);
    await call('B9', 'A→D lần 2', http(t, a).post(`${g}/invites`, { userId: d.id }), 409);
    await call('B13', 'A hủy D', http(t, a).del(`${g}/invites/${invD.body.invite.id}`), 204);
    await call('B9', 'C đề xuất D', http(t, c).post(`${g}/invites`, { userId: d.id }), 202);
    const dReq = (await call('B10', 'A (D)', http(t, a).get(`${g}/invites`), 200, OWNER_INVITE_ALLOW)).body.items[0].id;
    await call('B12', 'A từ chối D', http(t, a).post(`${g}/invites/${dReq}/reject`), 204);
    const invE = await call('B9', 'A→E', http(t, a).post(`${g}/invites`, { userId: e.id }), 201, OWNER_INVITE_ALLOW);
    await call('B19', 'E', http(t, e).post(`/api/anon-invites/${invE.body.invite.id}/decline`), 204);
    const invD2 = await call('B9', 'A→D lần 3', http(t, a).post(`${g}/invites`, { userId: d.id }), 201, OWNER_INVITE_ALLOW);
    aliases.push((await call('B18', 'D', http(t, d).post(`/api/anon-invites/${invD2.body.invite.id}/accept`), 200)).body.myAlias);
    const [aAlias, bAlias, cAlias, dAlias] = aliases as [AnonAlias, AnonAlias, AnonAlias, AnonAlias];

    // Người ngoài E: 404 cùng thân với nhóm không tồn tại – cũng được quét
    await call('B3', 'E (người ngoài)', http(t, e).get(g), 404);
    await call('B5', 'E (người ngoài)', http(t, e).get(`${g}/messages`), 404);

    // ---- AD-04: gửi tin qua B6 và anon:send; trùng; lỗi; giới hạn tốc độ ----
    const bMsg = await call('B6', 'B', http(t, b).post(`${g}/messages`, { content: 'Tin bí mật của B', clientMsgId: 'b-1' }), 201);
    await call('B6', 'B (trùng)', http(t, b).post(`${g}/messages`, { content: 'Tin bí mật của B', clientMsgId: 'b-1' }), 200);
    const cMsg = await call('B6', 'C', http(t, c).post(`${g}/messages`, { content: 'Tin của C', clientMsgId: 'c-1' }), 201);
    const aAck = await send(a, { groupId: gid, content: 'Tin của A qua socket', clientMsgId: 'a-1' });
    expect(aAck.ok).toBe(true);
    expect(await send(a, { groupId: gid, content: 'Tin của A qua socket', clientMsgId: 'a-1' })).toMatchObject({ ok: true, duplicate: true });
    expect(await send(d, { groupId: gid, content: '   ', clientMsgId: randomUUID() })).toMatchObject({ ok: false });
    expect(await send(e, { groupId: gid, content: 'Tin lén', clientMsgId: randomUUID() })).toMatchObject({
      ok: false,
      error: { code: 'CONVERSATION_NOT_FOUND' },
    });
    for (let i = 0; i < 10; i++) await http(t, d).post(`${g}/messages`, { content: `D ${i}`, clientMsgId: `d-${i}` });
    await call('B6', 'D (tin thứ 11 – 429)', http(t, d).post(`${g}/messages`, { content: 'quá nhanh', clientMsgId: 'd-x' }), 429);

    for (const [p, n] of [[a, 'A'], [b, 'B'], [c, 'C'], [d, 'D']] as const) {
      await call('B2', n, http(t, p).get('/api/anon-groups'), 200);
      await call('B3', n, http(t, p).get(g), 200);
      await call('B5', n, http(t, p).get(`${g}/messages`), 200);
      await call('B5', `${n} (before)`, http(t, p).get(`${g}/messages?before=${cMsg.body.message.id}`), 200);
    }

    // ---- AD-05: xóa một tin; thành viên thường thử xóa → 403 ----
    await call('B7', 'A xóa tin của C', http(t, a).del(`${g}/messages/${cMsg.body.message.id}`), 204);
    await call('B7', 'B (thành viên thường)', http(t, b).del(`${g}/messages/${bMsg.body.message.id}`), 403);

    // ---- R-AD-19 lớp (b): mọi tin hết hạn → anon:messages_expired (không gọi API nào trước purge) ----
    now = new Date(T0.getTime() + TTL_MS + 1000);
    expect(await purgeExpired(t.ctx)).toBeGreaterThan(0);
    await sleep(150);

    // ---- AD-05, AD-06: xóa toàn bộ → xóa thành viên → rời → chuyển quyền không rời → vào lại ----
    await call('B6', 'B (sau khi hết hạn)', http(t, b).post(`${g}/messages`, { content: 'Tin mới của B', clientMsgId: 'b-2' }), 201);
    await call('B8', 'A', http(t, a).del(`${g}/messages`), 204);
    await call('B14', 'A xóa D', http(t, a).del(`${g}/members/${dAlias.code}`), 204);
    await call('B3', 'D (đã bị xóa)', http(t, d).get(g), 404);
    await call('B16', 'C', http(t, c).post(`${g}/leave`), 204);
    await call('B16', 'A (trưởng nhóm – 403)', http(t, a).post(`${g}/leave`), 403);
    await call('B15', 'A→C (đã rời – 400)', http(t, a).post(`${g}/transfer-owner`, { alias: cAlias.code, leave: false }), 400);
    await call('B15', 'A→B leave=false', http(t, a).post(`${g}/transfer-owner`, { alias: bAlias.code, leave: false }), 200);
    const invC2 = await call('B9', 'B→C (trưởng nhóm mới)', http(t, b).post(`${g}/invites`, { userId: c.id }), 201, OWNER_INVITE_ALLOW);
    const cAgain = await call('B18', 'C (vào lại)', http(t, c).post(`/api/anon-invites/${invC2.body.invite.id}/accept`), 200);
    aliases.push(cAgain.body.myAlias);

    // B5 của từng thành viên khi nhóm có đủ 5 mẫu tin hệ thống
    const pages = new Map<string, AnonMessageDTO[]>();
    for (const [p, n] of [[a, 'A'], [b, 'B'], [c, 'C']] as const) {
      await call('B2', `${n} (cuối)`, http(t, p).get('/api/anon-groups'), 200);
      await call('B3', `${n} (cuối)`, http(t, p).get(g), 200);
      pages.set(n, (await call('B5', `${n} (cuối)`, http(t, p).get(`${g}/messages`), 200)).body.items);
    }
    const expectedSystem = [
      'Trưởng nhóm đã xóa lịch sử trò chuyện', // S-AD-05
      `${aliasLabel(dAlias)} đã bị xóa khỏi nhóm`, // S-AD-03
      `${aliasLabel(cAlias)} đã rời nhóm`, // S-AD-02
      'Trưởng nhóm đã được chuyển giao', // S-AD-04
      `${aliasLabel(cAgain.body.myAlias as AnonAlias)} đã tham gia nhóm`, // S-AD-01
    ];
    for (const [n, list] of pages) {
      const sys = list.filter((m) => m.type === 'system');
      expect(sys.map((m) => m.content), n).toEqual(expectedSystem);
      for (const m of sys) {
        expect(m.alias, n).toBeNull();
        expect(m.mine, n).toBe(false);
        expect(Date.parse(m.expiresAt) - Date.parse(m.createdAt)).toBe(TTL_MS);
      }
    }

    // ---- Chuyển quyền rồi rời; giải tán; sau giải tán → 404 ----
    await call('B15', 'B→A leave=true', http(t, b).post(`${g}/transfer-owner`, { alias: aAlias.code, leave: true }), 200);
    await call('B4', 'C (thành viên thường – 403)', http(t, c).del(g), 403);
    await call('B4', 'A', http(t, a).del(g), 204);
    await call('B3', 'A (sau giải tán)', http(t, a).get(g), 404);
    await sleep(200);

    // ---- Đủ 19 API, đủ 9 sự kiện ----
    expect([...apisCalled].sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)))).toEqual(
      Array.from({ length: 19 }, (_, i) => `B${i + 1}`),
    );
    const seen = new Set<string>();
    for (const list of events.values()) for (const ev of list) seen.add(ev.event);
    expect([...seen].sort()).toEqual(ALL_SERVER_EVENTS);

    // ---- R-AD-14: quét đệ quy mọi phản hồi, ack và sự kiện ----
    for (const r of recorded) expectNoIdentity(r.body, FORBIDDEN, { allow: r.allow, label: r.label });
    for (const [p, list] of events) {
      for (const ev of list) expectNoIdentity(ev.payload, FORBIDDEN, { label: `${p.name} ← ${ev.event}` });
    }
    // Mọi tin hệ thống đi qua sự kiện cũng không có biệt danh người gửi và chỉ mang biệt danh trong nội dung
    for (const list of events.values()) {
      for (const ev of list) {
        if (ev.event !== 'anon:message_new') continue;
        const m = (ev.payload as { message: AnonMessageDTO }).message;
        if (m.type === 'system') expect(m.alias).toBeNull();
      }
    }
    // E là người ngoài suốt kịch bản (chỉ có lời mời đã từ chối): chỉ nhận anon:invite_new của chính mình
    expect(events.get(e)!.map((x) => x.event)).toEqual(['anon:invite_new']);

    // ---- T-AD-25 / R-AD-15: nhật ký ----
    const logs = t.logs.join('\n');
    for (const s of [GROUP_NAME, 'Tin bí mật của B', 'Tin của C', 'Tin của A qua socket', 'Tin mới của B']) expect(logs).not.toContain(s);
    for (const al of aliases) {
      expect(logs).not.toContain(aliasLabel(al));
      expect(logs).not.toContain(`"${al.code}"`);
      expect(logs).not.toContain(`"${al.name}"`);
    }
    for (const u of ALL) expect(logs).not.toContain(u.displayName);
  });
});
