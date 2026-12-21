/**
 * Nhóm realtime với NHIỀU client thật (chỉ WebSocket): NH-02 gửi/nhận trong nhóm, sự kiện thay đổi thành viên,
 * tin hệ thống NH-04, đồng bộ danh sách/chưa đọc. T-GRP-02, 03, 06; T-UNR-05; NH-03 R6 (LLD 3.12, 3.8.2).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type {
  ConversationRemovedPayload,
  ConversationSummary,
  ConversationUpdatedPayload,
  MemberChangedPayload,
  MessageNewPayload,
  UnreadUpdatePayload,
} from '@chat/shared';
import { countRows, createGroup, userA, userB, userC, userD } from '../helpers/factories';
import { http, people, sendText, socketPool, type Person } from '../helpers/people';
import { collect, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
let pool: ReturnType<typeof socketPool>;
let a: Person, b: Person, c: Person, d: Person;

beforeEach(async () => {
  t = await startTestServer();
  pool = socketPool(t);
  [a, b, c, d] = await people(t, [userA, userB, userC, userD]);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

describe('A13: nhóm mới hiện ngay ở mọi thành viên (NH-01; CH-06 R4)', () => {
  it('A, B, C nhận conversation:updated với myRole đúng; D không nhận', async () => {
    const [sa, sb, sc, sd] = await Promise.all([pool.connect(a), pool.connect(b), pool.connect(c), pool.connect(d)]);
    const wait = (s: typeof sa) => waitFor<ConversationUpdatedPayload>(s, 'conversation:updated');
    const got = Promise.all([wait(sa), wait(sb), wait(sc)]);
    const gotD = collect(sd, 'conversation:updated');
    const g = await createGroup(t, a.cookie, 'Phòng Kế hoạch', [b.id, c.id]);
    const [pa, pb, pc] = await got;
    expect([pa, pb, pc].map((p) => p.conversation.id)).toEqual([g, g, g]);
    expect([pa, pb, pc].map((p) => p.conversation.myRole)).toEqual(['owner', 'member', 'member']);
    expect(pb.conversation).toMatchObject({ type: 'group', name: 'Phòng Kế hoạch', memberCount: 3 });
    await sleep(150);
    expect(gotD).toHaveLength(0);
  });
});

describe('NH-02: gửi/nhận realtime trong nhóm (AC-NH02-1, AC-NH02-2)', () => {
  it('A gửi → B và C nhận message:new với tên người gửi; B, C có unread 1; D (ngoài nhóm) không nhận gì', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    const [sa, sb, sc, sd] = await Promise.all([pool.connect(a), pool.connect(b), pool.connect(c), pool.connect(d)]);
    const gotB = waitFor<MessageNewPayload>(sb, 'message:new');
    const gotC = waitFor<MessageNewPayload>(sc, 'message:new');
    const unreadC = waitFor<UnreadUpdatePayload>(sc, 'unread:update');
    const dEvents = ['message:new', 'unread:update', 'conversation:updated', 'member:changed'].map((e) => collect(sd, e));

    const content = 'Họp nhóm lúc 14h nhé!\nNhớ mang tài liệu.';
    const ack = await sendText(sa, g, content);
    expect(ack.ok).toBe(true);
    for (const p of [await gotB, await gotC]) {
      expect(p.message).toMatchObject({ conversationId: g, type: 'text', content });
      expect(p.message.sender).toEqual({ id: a.id, username: userA.username, displayName: userA.displayName });
    }
    expect(await unreadC).toEqual({ conversationId: g, unread: 1, totalUnread: 1 });
    await sleep(150);
    expect(dEvents.map((e) => e.length)).toEqual([0, 0, 0, 0]);

    // D gửi vào nhóm → bị từ chối, không có dòng nào
    const dAck = await sendText(sd, g, 'chen ngang');
    expect(dAck).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
    expect(await countRows(t, 'messages')).toBe(1);
  });
});

describe('T-GRP-02: trưởng nhóm thêm D (AC-NH03-1, T-UNR-05a)', () => {
  it('D nhận conversation:updated (unread 0) và message:new member_added; cả nhóm nhận tin hệ thống + member:changed; D đọc được 10 tin cũ', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    const sa = await pool.connect(a);
    for (let i = 1; i <= 10; i++) await sendText(sa, g, `Tin cũ ${i}`);
    const [sb, sd] = await Promise.all([pool.connect(b), pool.connect(d)]);
    const dUpdated = waitFor<ConversationUpdatedPayload>(sd, 'conversation:updated');
    const dMsg = waitFor<MessageNewPayload>(sd, 'message:new');
    const bMsg = waitFor<MessageNewPayload>(sb, 'message:new');
    const bMembers = waitFor<MemberChangedPayload>(sb, 'member:changed');
    const dMembers = waitFor<MemberChangedPayload>(sd, 'member:changed');
    const bUnread = collect<UnreadUpdatePayload>(sb, 'unread:update');

    await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }).expect(201);

    const up = await dUpdated;
    expect(up.conversation).toMatchObject({ id: g, myRole: 'member', memberCount: 4, unread: 0 });
    for (const m of [(await dMsg).message, (await bMsg).message]) {
      expect(m).toMatchObject({ type: 'system', sender: null, systemEvent: 'member_added', content: 'An Nguyễn đã thêm Dũng Phạm vào nhóm' });
    }
    for (const p of [await bMembers, await dMembers]) {
      expect(p.conversationId).toBe(g);
      expect(p.members.map((m) => m.user.id).sort()).toEqual([a.id, b.id, c.id, d.id].sort());
    }
    await sleep(150);
    expect(bUnread).toHaveLength(0); // tin hệ thống không làm tăng chưa đọc

    const history = (await http(t, d).get(`/api/conversations/${g}/messages`)).body.items as { content: string }[];
    expect(history).toHaveLength(11);
    expect(history[0]!.content).toBe('Tin cũ 1');
    // TB-01 R7: 10 tin cũ không tính là chưa đọc với D
    const listD = (await http(t, d).get('/api/conversations')).body;
    expect(listD.items[0].unread).toBe(0);
    expect(listD.totalUnread).toBe(0);
    // Tin mới sau khi D vào thì được tính
    const unreadD = waitFor<UnreadUpdatePayload>(sd, 'unread:update');
    await sendText(sa, g, 'Chào D');
    expect(await unreadD).toEqual({ conversationId: g, unread: 1, totalUnread: 1 });
  });

  it('T-UNR-05b: nhóm vừa tạo, chưa có tin → thêm D được (201), mốc đọc của D = 0', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }).expect(201);
    const [cursor] = await t.query<{ v: number }>(
      'SELECT last_read_message_id AS v FROM message_read_cursors WHERE conversation_id = ? AND user_id = ?',
      [g, d.id],
    );
    expect(cursor?.v).toBe(0);
    expect((await http(t, d).get('/api/conversations')).body.items[0].unread).toBe(0);
  });
});

describe('T-GRP-03: trưởng nhóm xóa D (AC-NH03-2; NH-03 R6)', () => {
  it('D nhận conversation:removed (không kèm nội dung tin), KHÔNG nhận tin hệ thống; người còn lại nhận; sau đó D không nhận gì, không gửi được', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id, d.id]);
    const [sa, sb, sd] = await Promise.all([pool.connect(a), pool.connect(b), pool.connect(d)]);
    const dRemoved = waitFor<ConversationRemovedPayload>(sd, 'conversation:removed');
    const dAfter = ['message:new', 'member:changed', 'unread:update', 'conversation:updated'].map((e) => collect(sd, e));
    const bMsg = waitFor<MessageNewPayload>(sb, 'message:new');
    const bMembers = waitFor<MemberChangedPayload>(sb, 'member:changed');

    await http(t, a).del(`/api/conversations/${g}/members/${d.id}`).expect(204);

    expect(await dRemoved).toEqual({ conversationId: g, reason: 'removed' });
    expect((await bMsg).message).toMatchObject({ systemEvent: 'member_removed', content: 'An Nguyễn đã xóa Dũng Phạm khỏi nhóm' });
    expect((await bMembers).members.map((m) => m.user.id).sort()).toEqual([a.id, b.id, c.id].sort());

    // Nhóm tiếp tục nhắn – D không còn nhận gì
    const bNext = waitFor<MessageNewPayload>(sb, 'message:new');
    await sendText(sa, g, 'D đã rời, nói chuyện riêng');
    await bNext;
    await sleep(150);
    expect(dAfter.map((e) => e.length)).toEqual([0, 0, 0, 0]);
    expect((await sendText(sd, g, 'D cố gửi')).ok).toBe(false);
    expect((await http(t, d).get(`/api/conversations/${g}/messages`)).status).toBe(404);
  });
});

describe('A17: thành viên rời nhóm – mọi tab của người rời được báo (FRS-13)', () => {
  it('B có 2 tab: cả hai nhận conversation:removed { reason: "left" }; A, C nhận "Bình Trần đã rời nhóm"', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    const [b1, b2, sc] = [await pool.connect(b), await pool.connect(b), await pool.connect(c)];
    const r1 = waitFor<ConversationRemovedPayload>(b1, 'conversation:removed');
    const r2 = waitFor<ConversationRemovedPayload>(b2, 'conversation:removed');
    const bMsgs = collect(b1, 'message:new');
    const cMsg = waitFor<MessageNewPayload>(sc, 'message:new');
    await http(t, b).post(`/api/conversations/${g}/leave`).expect(204);
    expect(await r1).toEqual({ conversationId: g, reason: 'left' });
    expect(await r2).toEqual({ conversationId: g, reason: 'left' });
    expect((await cMsg).message).toMatchObject({ systemEvent: 'member_left', content: 'Bình Trần đã rời nhóm' });
    await sleep(150);
    expect(bMsgs).toHaveLength(0);
  });
});

describe('T-GRP-06: 4 sự kiện → đúng 4 tin hệ thống, đúng thứ tự, không tăng chưa đọc (AC-NH04-1, AC-FRS14-3)', () => {
  it('thêm D, xóa D, B rời, đổi tên → C (đang ở chỗ khác) thấy 4 tin đúng thứ tự; unread của C vẫn 0; còn sau khi đăng nhập lại', async () => {
    const g = await createGroup(t, a.cookie, 'Phòng Kế hoạch', [b.id, c.id]);
    const sc = await pool.connect(c);
    const cMsgs = collect<MessageNewPayload>(sc, 'message:new');
    const cUnread = collect<UnreadUpdatePayload>(sc, 'unread:update');
    const cUpdated = collect<ConversationUpdatedPayload>(sc, 'conversation:updated');

    await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }).expect(201);
    await http(t, a).del(`/api/conversations/${g}/members/${d.id}`).expect(204);
    await http(t, b).post(`/api/conversations/${g}/leave`).expect(204);
    await http(t, a).patch(`/api/conversations/${g}`, { name: 'Nhóm Dự án' }).expect(200);
    await sleep(200);

    const expected = [
      ['member_added', 'An Nguyễn đã thêm Dũng Phạm vào nhóm'],
      ['member_removed', 'An Nguyễn đã xóa Dũng Phạm khỏi nhóm'],
      ['member_left', 'Bình Trần đã rời nhóm'],
      ['group_renamed', 'An Nguyễn đã đổi tên nhóm thành “Nhóm Dự án”'],
    ];
    expect(cMsgs.map((p) => [p.message.systemEvent, p.message.content])).toEqual(expected);
    expect(cUnread).toHaveLength(0);
    expect(cUpdated.at(-1)?.conversation).toMatchObject({ name: 'Nhóm Dự án', unread: 0, memberCount: 2 });

    // AC-NH04-2: đăng xuất rồi đăng nhập lại → 4 tin vẫn còn; trích đoạn trong danh sách là tin hệ thống cuối
    await http(t, c).post('/api/auth/logout').expect(204);
    const login = await http(t, a).post('/api/auth/login', { username: userC.username, password: userC.password });
    const cookie = (login.headers['set-cookie'] as unknown as string[])[0]!.split(';')[0]!;
    const c2 = { ...c, cookie };
    const h = (await http(t, c2).get(`/api/conversations/${g}/messages`)).body.items as { systemEvent: string; content: string }[];
    expect(h.map((m) => [m.systemEvent, m.content])).toEqual(expected);
    const item = (await http(t, c2).get('/api/conversations')).body.items[0] as ConversationSummary;
    expect(item.lastMessage).toMatchObject({ type: 'system', sender: null, preview: 'An Nguyễn đã đổi tên nhóm thành “Nhóm Dự án”' });
    expect(item.unread).toBe(0);
  });
});

describe('NH-04 R4: người dùng không tự tạo được tin hệ thống', () => {
  it('message:send kèm type "system" / systemEvent → vẫn lưu là tin text của chính người gửi', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm', [b.id, c.id]);
    const sb = await pool.connect(b);
    const ack = await sendText(sb, g, 'giả tin hệ thống');
    expect(ack.ok).toBe(true);
    const { randomUUID } = await import('node:crypto');
    const forged = await sb.timeout(3000).emitWithAck('message:send', {
      conversationId: g,
      content: 'An Nguyễn đã xóa Cường Lê khỏi nhóm',
      clientMessageId: randomUUID(),
      type: 'system',
      systemEvent: 'member_removed',
    });
    expect(forged.ok && forged.message).toMatchObject({ type: 'text', systemEvent: null, sender: { id: b.id } });
    expect((await t.query("SELECT count(*) AS n FROM messages WHERE type = 'system'"))[0]).toEqual({ n: 0 });
  });
});
