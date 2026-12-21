/**
 * A8–A11: mở hội thoại 1-1 không trùng (CH-01), danh sách theo tin mới nhất (CH-06),
 * lịch sử 50 tin mỗi lần theo con trỏ (CH-03). T-CONV-01..04, T-MSG-01..03 (LLD 3.12).
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import type { ConversationSummary, MessageDTO, SendAck } from '@chat/shared';
import { countRows, openDirect, registerAndLogin, userA, userB, userC } from '../helpers/factories';
import { connectOrThrow, emitWithAck } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';

type U = { id: number; cookie: string };
let t: TestServer;
let a: U, b: U, c: U;
const opened: Socket[] = [];

beforeEach(async () => {
  t = await startTestServer();
  const [ra, rb, rc] = [await registerAndLogin(t, userA), await registerAndLogin(t, userB), await registerAndLogin(t, userC)];
  a = { id: ra.user.id, cookie: ra.cookie };
  b = { id: rb.user.id, cookie: rb.cookie };
  c = { id: rc.user.id, cookie: rc.cookie };
});
afterEach(async () => {
  opened.splice(0).forEach((s) => s.close());
  await t.close();
});

const get = (u: U, path: string) => supertest(t.server).get(path).set('Cookie', u.cookie);
const post = (u: U, path: string, body: object) => supertest(t.server).post(path).set('Cookie', u.cookie).send(body);

async function sendMany(u: U, conversationId: number, contents: string[]): Promise<number[]> {
  const s = await connectOrThrow(t.url, u.cookie);
  opened.push(s);
  const ids: number[] = [];
  for (const content of contents) {
    const ack = await emitWithAck<SendAck>(s, 'message:send', { conversationId, content, clientMessageId: randomUUID() });
    if (!ack.ok) throw new Error(ack.error.code);
    ids.push(ack.message.id);
  }
  return ids;
}

describe('A8 POST /api/conversations/direct (CH-01)', () => {
  it('T-CONV-01: A mở B hai lần, B mở A → 201 rồi 200, 200; cùng một id; chỉ 1 hội thoại (AC-CH01-1)', async () => {
    const r1 = await post(a, '/api/conversations/direct', { userId: b.id });
    const r2 = await post(a, '/api/conversations/direct', { userId: b.id });
    const r3 = await post(b, '/api/conversations/direct', { userId: a.id });
    expect([r1.status, r2.status, r3.status]).toEqual([201, 200, 200]);
    expect([r1.body.created, r2.body.created, r3.body.created]).toEqual([true, false, false]);
    expect(new Set([r1.body.conversation.id, r2.body.conversation.id, r3.body.conversation.id]).size).toBe(1);
    expect(await countRows(t, 'conversations')).toBe(1);
    expect(await countRows(t, 'conversation_members')).toBe(2);
    const conv: ConversationSummary = r1.body.conversation;
    expect(conv).toMatchObject({ type: 'direct', name: null, memberCount: 2, myRole: 'member', unread: 0, lastMessage: null });
    expect(conv.peer).toEqual({ id: b.id, username: userB.username, displayName: userB.displayName });
    expect(r3.body.conversation.peer.id).toBe(a.id);
  });

  it('T-CONV-02: 10 yêu cầu mở cùng lúc (cả hai phía) → chỉ có 1 hội thoại', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        i % 2 ? post(a, '/api/conversations/direct', { userId: b.id }) : post(b, '/api/conversations/direct', { userId: a.id }),
      ),
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 200)).toHaveLength(9);
    expect(new Set(results.map((r) => r.body.conversation.id)).size).toBe(1);
    expect(await countRows(t, 'conversations')).toBe(1);
  });

  it('T-CONV-03: với chính mình → 400 SELF_CONVERSATION; người không tồn tại → 404 USER_NOT_FOUND; userId sai kiểu → 400', async () => {
    const self = await post(a, '/api/conversations/direct', { userId: a.id });
    expect(self.status).toBe(400);
    expect(self.body.error).toMatchObject({ code: 'SELF_CONVERSATION', messageKey: 'E-CH01-01' });
    const missing = await post(a, '/api/conversations/direct', { userId: 999999 });
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('USER_NOT_FOUND');
    expect((await post(a, '/api/conversations/direct', { userId: 'abc' })).status).toBe(400);
    expect((await post(a, '/api/conversations/direct', {})).status).toBe(400);
    expect(await countRows(t, 'conversations')).toBe(0);
  });

  it('AC-CH01-2: sau khi A nhắn, B mở A → đúng hội thoại cũ, thấy tin A đã gửi', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    await sendMany(a, id, ['tin đầu tiên']);
    const r = await post(b, '/api/conversations/direct', { userId: a.id });
    expect(r.status).toBe(200);
    expect(r.body.conversation.id).toBe(id);
    const msgs = await get(b, `/api/conversations/${id}/messages`);
    expect(msgs.body.items.map((m: MessageDTO) => m.content)).toEqual(['tin đầu tiên']);
  });

  it('không có phiên → 401', async () => {
    const r = await supertest(t.server).post('/api/conversations/direct').send({ userId: b.id });
    expect(r.status).toBe(401);
  });
});

describe('A9 GET /api/conversations (CH-06)', () => {
  it('T-CONV-04: C nhắn trước, B nhắn sau → B đứng trên C; preview, lastMessageAt, unread đúng (AC-CH06-1, 2)', async () => {
    const withC = await openDirect(t, c.cookie, a.id);
    const withB = await openDirect(t, b.cookie, a.id);
    await sendMany(c, withC, ['Chào A, mình là C']);
    await sendMany(b, withB, ['Chào A, mình là B', 'Tin thứ hai của B']);

    const r = await get(a, '/api/conversations');
    expect(r.status).toBe(200);
    const items: ConversationSummary[] = r.body.items;
    expect(items.map((x) => x.peer?.id)).toEqual([b.id, c.id]);
    expect(items[0]!.lastMessage).toMatchObject({ preview: 'Tin thứ hai của B', sender: { id: b.id } });
    expect(items[0]!.lastMessageAt).toBe(items[0]!.lastMessage!.createdAt);
    expect(items.map((x) => x.unread)).toEqual([2, 1]);
    expect(r.body.totalUnread).toBe(3);

    // C nhắn thêm → C nhảy lên đầu
    await sendMany(c, withC, ['C lại nhắn']);
    const r2 = await get(a, '/api/conversations');
    expect(r2.body.items.map((x: ConversationSummary) => x.peer?.id)).toEqual([c.id, b.id]);
  });

  it('CH-01 R4: hội thoại vừa mở, chưa có tin → chỉ người mở thấy; người kia thấy sau tin đầu tiên', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    expect((await get(a, '/api/conversations')).body.items.map((x: ConversationSummary) => x.id)).toEqual([id]);
    expect((await get(b, '/api/conversations')).body.items).toEqual([]);
    await sendMany(a, id, ['xin chào']);
    expect((await get(b, '/api/conversations')).body.items.map((x: ConversationSummary) => x.id)).toEqual([id]);
  });

  it('preview cắt ở 200 ký tự (theo code point); người ngoài không thấy hội thoại của người khác', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    await sendMany(a, id, ['ắ'.repeat(300)]);
    const item: ConversationSummary = (await get(b, '/api/conversations')).body.items[0];
    expect([...item.lastMessage!.preview]).toHaveLength(200);
    expect((await get(c, '/api/conversations')).body).toEqual({ items: [], totalUnread: 0 });
  });
});

describe('A10 GET /api/conversations/:id', () => {
  it('thành viên xem được chi tiết và danh sách thành viên', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    const r = await get(b, `/api/conversations/${id}`);
    expect(r.status).toBe(200);
    expect(r.body.conversation.id).toBe(id);
    expect(r.body.members.map((m: { user: { id: number } }) => m.user.id).sort()).toEqual([a.id, b.id].sort());
    expect(JSON.stringify(r.body)).not.toMatch(/password|token/i);
  });

  it(':id không phải số nguyên dương → 400', async () => {
    expect((await get(a, '/api/conversations/abc')).status).toBe(400);
    expect((await get(a, '/api/conversations/0')).status).toBe(400);
  });
});

describe('A11 GET /api/conversations/:id/messages (CH-03)', () => {
  it('T-MSG-01: 120 tin → 50 (71–120) + 50 (21–70) + 20 (1–20); hasMore true, true, false; không trùng (AC-CH03-1, 2)', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    await sendMany(a, id, Array.from({ length: 120 }, (_, i) => `Tin ${i + 1}`));

    const p1 = (await get(b, `/api/conversations/${id}/messages`)).body;
    expect(p1.items).toHaveLength(50);
    expect(p1.items[0].content).toBe('Tin 71');
    expect(p1.items[49].content).toBe('Tin 120');
    expect(p1.hasMore).toBe(true);
    expect(p1.nextBefore).toBe(p1.items[0].id);

    const p2 = (await get(b, `/api/conversations/${id}/messages?before=${p1.nextBefore}`)).body;
    expect(p2.items.map((m: MessageDTO) => m.content)).toEqual(Array.from({ length: 50 }, (_, i) => `Tin ${i + 21}`));
    expect(p2.hasMore).toBe(true);

    const p3 = (await get(b, `/api/conversations/${id}/messages?before=${p2.nextBefore}`)).body;
    expect(p3.items.map((m: MessageDTO) => m.content)).toEqual(Array.from({ length: 20 }, (_, i) => `Tin ${i + 1}`));
    expect(p3.hasMore).toBe(false);
    expect(p3.nextBefore).toBeNull();

    const all = [...p3.items, ...p2.items, ...p1.items].map((m: MessageDTO) => m.id);
    expect(new Set(all).size).toBe(120);
    expect(all).toEqual([...all].sort((x, y) => x - y)); // tăng dần, cũ → mới
  });

  it('CH-03 R4: tin mới đến trong lúc đang cuộn không làm trùng hay sót tin', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    await sendMany(a, id, Array.from({ length: 60 }, (_, i) => `Tin ${i + 1}`));
    const p1 = (await get(b, `/api/conversations/${id}/messages`)).body;
    await sendMany(a, id, ['Tin mới 1', 'Tin mới 2']); // tin mới đến giữa hai lần cuộn
    const p2 = (await get(b, `/api/conversations/${id}/messages?before=${p1.nextBefore}`)).body;
    expect(p2.items.map((m: MessageDTO) => m.content)).toEqual(Array.from({ length: 10 }, (_, i) => `Tin ${i + 1}`));
  });

  it('T-MSG-02: limit=51, limit=0, cả before lẫn after, before không phải số → 400', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    for (const q of ['limit=51', 'limit=0', 'before=5&after=1', 'before=abc', 'after=-1']) {
      const r = await get(a, `/api/conversations/${id}/messages?${q}`);
      expect(r.status, q).toBe(400);
      expect(r.body.error.code).toBe('VALIDATION_ERROR');
    }
    expect((await get(a, `/api/conversations/${id}/messages?limit=10`)).status).toBe(200);
  });

  it('T-MSG-03: after = id → trả đúng các tin mới, tăng dần (tải bù khi kết nối lại)', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    const [first] = await sendMany(a, id, ['cũ']);
    await sendMany(a, id, ['mới 1', 'mới 2', 'mới 3']);
    const r = (await get(b, `/api/conversations/${id}/messages?after=${first}`)).body;
    expect(r.items.map((m: MessageDTO) => m.content)).toEqual(['mới 1', 'mới 2', 'mới 3']);
    expect(r.hasMore).toBe(false);
    expect(r.nextBefore).toBeNull();
  });

  it('clientMessageId chỉ hiện trong tin của chính người xem', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    await sendMany(a, id, ['x']);
    const asA = (await get(a, `/api/conversations/${id}/messages`)).body.items[0];
    const asB = (await get(b, `/api/conversations/${id}/messages`)).body.items[0];
    expect(asA.clientMessageId).toMatch(/^[0-9a-f-]{36}$/);
    expect(asB.clientMessageId).toBeNull();
  });
});
