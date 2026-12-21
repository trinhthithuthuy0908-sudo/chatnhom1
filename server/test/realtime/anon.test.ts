/**
 * AD-04 – kênh realtime (LLD 3.14.5; 11-test-cases T-AD-32, T-AD-34, T-AD-35):
 * - `anon:send` có ack; người gửi lấy từ phiên; trùng clientMsgId không tạo tin thứ hai, không phát lại.
 * - `anon:message_new` tới từng thành viên hiện tại (kể cả tab khác của người gửi), `mine` dựng riêng từng người,
 *   payload không có danh tính (R-AD-14 – dùng helper expectNoIdentity của giai đoạn 2); người ngoài không nhận.
 * - Tin hệ thống "{biệt danh} đã tham gia nhóm" phát tới mọi thành viên, chỉ chứa biệt danh (R-AD-27).
 * - Người ngoài gửi qua socket → ack CONVERSATION_NOT_FOUND, không lưu gì.
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aliasLabel, type AnonMessageNewPayload, type AnonSendAck } from '@chat/shared';
import { userA, userB, userC, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { collect, emitWithAck, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  addToGroup,
  anonMessageIds,
  createAnonGroup,
  expectNoIdentity,
  identityStrings,
  inviteAs,
  postAnon,
  recordAnonEvents,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userE] as const;
const FORBIDDEN = identityStrings(ALL);

let t: TestServer;
let a: Person, b: Person, c: Person, e: Person;
let pool: ReturnType<typeof socketPool>;

beforeEach(async () => {
  t = await startTestServer();
  [a, b, c, e] = await people(t, ALL);
  pool = socketPool(t);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

const anonSend = (s: Awaited<ReturnType<typeof pool.connect>>, payload: unknown) =>
  emitWithAck<AnonSendAck>(s, 'anon:send', payload);

describe('T-AD-34, T-AD-35 / R-AD-22, R-AD-14: gửi qua anon:send, phát đúng người, mine đúng', () => {
  it('A, B, C trong G; E ngoài: B gửi bằng socket → ack ok; A, C nhận mine=false với biệt danh B; 2 tab của B nhận mine=true; E không nhận; không có danh tính', async () => {
    const g = await createAnonGroup(t, a);
    const bAlias = (await addToGroup(t, a, g.groupId, b)).myAlias;
    await addToGroup(t, a, g.groupId, c);

    const sa = await pool.connect(a);
    const sb1 = await pool.connect(b);
    const sb2 = await pool.connect(b);
    const sc = await pool.connect(c);
    const se = await pool.connect(e);
    const all = [sa, sb1, sb2, sc, se].map((s) => recordAnonEvents(s));
    const eGot = collect(se, 'anon:message_new');

    const waits = [sa, sb2, sc].map((s) => waitFor<AnonMessageNewPayload>(s, 'anon:message_new'));
    const ack = await anonSend(sb1, { groupId: g.groupId, content: 'Chào cả nhà 🍀\nĐi ăn trưa không?', clientMsgId: randomUUID() });
    expect(ack.ok).toBe(true);
    if (!ack.ok) return;
    expect(ack.duplicate).toBe(false);
    expect(ack.message).toMatchObject({ groupId: g.groupId, type: 'text', alias: bAlias, mine: true });
    expect(ack.message.content).toBe('Chào cả nhà 🍀\nĐi ăn trưa không?');

    const [toA, toB2, toC] = await Promise.all(waits);
    expect(toA).toEqual({ groupId: g.groupId, message: { ...ack.message, mine: false } });
    expect(toC).toEqual({ groupId: g.groupId, message: { ...ack.message, mine: false } });
    expect(toB2).toEqual({ groupId: g.groupId, message: ack.message });
    await sleep(150);
    expect(eGot).toEqual([]);

    // R-AD-14: quét đệ quy ack và mọi sự kiện anon:* của cả 5 kết nối
    expectNoIdentity(ack, FORBIDDEN, { label: 'ack anon:send' });
    for (const list of all) for (const ev of list) expectNoIdentity(ev.payload, FORBIDDEN, { label: ev.event });
    expect(JSON.stringify(toA)).not.toMatch(/sender/i);
  });

  it('B6 (REST) cũng phát anon:message_new tới mọi thành viên, cùng khuôn với ack của socket', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const sa = await pool.connect(a);
    const got = waitFor<AnonMessageNewPayload>(sa, 'anon:message_new');
    const r = await postAnon(t, b, g.groupId, 'qua REST');
    expect(r.status).toBe(201);
    expect(await got).toEqual({ groupId: g.groupId, message: { ...r.body.message, mine: false } });
  });

  it('người gửi luôn lấy từ phiên: trường senderId / alias giả trong payload bị bỏ qua', async () => {
    const g = await createAnonGroup(t, a);
    const bAlias = (await addToGroup(t, a, g.groupId, b)).myAlias;
    const sb = await pool.connect(b);
    const ack = await anonSend(sb, {
      groupId: g.groupId,
      content: 'x',
      clientMsgId: randomUUID(),
      senderId: a.id,
      alias: 'xoai',
    });
    expect(ack.ok && ack.message.alias).toEqual(bAlias);
    const row = await t.query<{ sender_id: number }>('SELECT sender_id FROM anon_messages WHERE id = ?', [
      ack.ok ? ack.message.id : 0,
    ]);
    expect(Number(row[0]!.sender_id)).toBe(b.id);
  });
});

describe('T-AD-32 / R-AD-21: chống gửi trùng qua socket', () => {
  it('cùng clientMsgId gửi 2 lần qua anon:send → ack lần 2 duplicate: true, cùng id; 1 dòng; A chỉ nhận 1 lần', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const sa = await pool.connect(a);
    const sb = await pool.connect(b);
    const aGot = collect(sa, 'anon:message_new');
    const payload = { groupId: g.groupId, content: 'Một lần', clientMsgId: 'ma-socket-1' };
    const first = await anonSend(sb, payload);
    const again = await anonSend(sb, payload);
    expect(first.ok && again.ok).toBe(true);
    if (!first.ok || !again.ok) return;
    expect(again.duplicate).toBe(true);
    expect(again.message).toEqual(first.message);
    // Gửi lại qua REST với cùng mã → vẫn là tin đó
    const rest = await postAnon(t, b, g.groupId, 'Một lần', 'ma-socket-1');
    expect(rest.status).toBe(200);
    expect(rest.body.message.id).toBe(first.message.id);
    const rows = await t.query('SELECT id FROM anon_messages WHERE client_msg_id = ?', ['ma-socket-1']);
    expect(rows).toHaveLength(1);
    await sleep(150);
    expect(aGot).toHaveLength(1);
  });
});

describe('Lỗi qua ack của anon:send (LLD 3.14.5)', () => {
  it('rỗng → MESSAGE_EMPTY; 2.001 ký tự → ANON_MESSAGE_TOO_LONG; thiếu groupId → VALIDATION_ERROR; tin thứ 11 → ANON_RATE_LIMITED', async () => {
    const g = await createAnonGroup(t, a);
    const sa = await pool.connect(a);
    const send = (content: unknown, extra: object = {}) =>
      anonSend(sa, { groupId: g.groupId, content, clientMsgId: randomUUID(), ...extra });
    expect(await send('   ')).toEqual({ ok: false, error: { code: 'MESSAGE_EMPTY', messageKey: null } });
    expect(await send('a'.repeat(2001))).toEqual({
      ok: false,
      error: { code: 'ANON_MESSAGE_TOO_LONG', messageKey: 'E-AD04-02' },
    });
    expect(await anonSend(sa, { content: 'x', clientMsgId: randomUUID() })).toMatchObject({
      ok: false,
      error: { code: 'VALIDATION_ERROR' },
    });
    expect(await anonSend(sa, 'không phải object')).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    for (let i = 0; i < 10; i++) expect((await send(`tin ${i}`)).ok).toBe(true);
    expect(await send('tin 11')).toEqual({ ok: false, error: { code: 'ANON_RATE_LIMITED', messageKey: 'E-AD04-01' } });
  });

  it('T-AD-34: người ngoài E gửi bằng socket → ack CONVERSATION_NOT_FOUND, không có tin nào được lưu, không ai nhận gì', async () => {
    const g = await createAnonGroup(t, a);
    const sa = await pool.connect(a);
    const aGot = collect(sa, 'anon:message_new');
    const se = await pool.connect(e);
    const before = await anonMessageIds(t, g.groupId);
    for (const groupId of [g.groupId, 999999]) {
      const ack = await anonSend(se, { groupId, content: 'Tin lén', clientMsgId: randomUUID() });
      expect(ack).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
    }
    // C có lời mời nhưng chưa đồng ý (R-AD-05)
    await inviteAs(t, a, g.groupId, c.id);
    const sc = await pool.connect(c);
    expect(await anonSend(sc, { groupId: g.groupId, content: 'x', clientMsgId: randomUUID() })).toMatchObject({
      ok: false,
      error: { code: 'CONVERSATION_NOT_FOUND' },
    });
    expect(await anonMessageIds(t, g.groupId)).toEqual(before);
    await sleep(150);
    expect(aGot).toEqual([]);
  });
});

describe('R-AD-27: tin hệ thống "{biệt danh} đã tham gia nhóm" qua realtime', () => {
  it('C đồng ý → A, B và chính C nhận anon:message_new chỉ chứa biệt danh của C; không có username, display_name, user_id của C', async () => {
    const g = await createAnonGroup(t, a);
    await addToGroup(t, a, g.groupId, b);
    const inviteId = await inviteAs(t, a, g.groupId, c.id);
    const [sa, sb, sc, se] = [await pool.connect(a), await pool.connect(b), await pool.connect(c), await pool.connect(e)];
    const waits = [sa, sb, sc].map((s) => waitFor<AnonMessageNewPayload>(s, 'anon:message_new'));
    const eGot = collect(se, 'anon:message_new');

    const joined = (await http(t, c).post(`/api/anon-invites/${inviteId}/accept`)).body;
    const got = await Promise.all(waits);
    for (const p of got) {
      expect(p.groupId).toBe(g.groupId);
      expect(p.message).toMatchObject({
        type: 'system',
        content: `${aliasLabel(joined.myAlias)} đã tham gia nhóm`,
        alias: null,
        mine: false,
      });
      expectNoIdentity(p, FORBIDDEN, { label: 'tin hệ thống tham gia' });
      expect(p.message.content).not.toContain(userC.username);
      expect(p.message.content).not.toContain(userC.displayName);
      expect(JSON.stringify(p)).not.toContain(`"${c.id}"`);
      expect(Object.keys(p.message)).not.toContain('senderId');
    }
    await sleep(150);
    expect(eGot).toEqual([]);
  });
});
