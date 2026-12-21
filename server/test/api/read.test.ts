/**
 * Số tin chưa đọc (TB-01) – A9, A12, sự kiện unread:update. T-UNR-01, 02, 03, 04 (LLD 3.12).
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import type { SendAck, UnreadUpdatePayload } from '@chat/shared';
import { openDirect, registerAndLogin, userA, userB, userC } from '../helpers/factories';
import { collect, connectOrThrow, emitWithAck, sleep, waitFor } from '../helpers/socketClient';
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

async function connect(u: U): Promise<Socket> {
  const s = await connectOrThrow(t.url, u.cookie);
  opened.push(s);
  return s;
}
async function send(s: Socket, conversationId: number, content: string): Promise<number> {
  const ack = await emitWithAck<SendAck>(s, 'message:send', { conversationId, content, clientMessageId: randomUUID() });
  if (!ack.ok) throw new Error(ack.error.code);
  return ack.message.id;
}
const list = (u: U) => supertest(t.server).get('/api/conversations').set('Cookie', u.cookie);
const markRead = (u: U, id: number, lastReadMessageId: unknown) =>
  supertest(t.server).post(`/api/conversations/${id}/read`).set('Cookie', u.cookie).send({ lastReadMessageId });

describe('T-UNR-01: A gửi 3 tin → B thấy unread 3 realtime và qua A9 (AC-TB01-1)', () => {
  it('B nhận unread:update 1, 2, 3; A9 của B trả unread 3, totalUnread 3', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    const sa = await connect(a);
    const sb = await connect(b);
    const updates = collect<UnreadUpdatePayload>(sb, 'unread:update');
    for (const s of ['một', 'hai', 'ba']) await send(sa, id, s);
    await sleep(150);
    expect(updates).toEqual([1, 2, 3].map((n) => ({ conversationId: id, unread: n, totalUnread: n })));
    const r = await list(b);
    expect(r.body.items[0].unread).toBe(3);
    expect(r.body.totalUnread).toBe(3);
  });

  it('tổng cộng dồn nhiều hội thoại; tin của chính mình không tính (TB-01 R3)', async () => {
    const ab = await openDirect(t, a.cookie, b.id);
    const cb = await openDirect(t, c.cookie, b.id);
    const sa = await connect(a);
    const sb = await connect(b);
    const sc = await connect(c);
    const pushedToB = collect<UnreadUpdatePayload>(sb, 'unread:update');
    await send(sa, ab, 'a1');
    await send(sa, ab, 'a2');
    await send(sb, ab, 'B trả lời'); // tin của B không làm tăng unread của B
    await send(sc, cb, 'c1');
    await sleep(150);
    // Sự kiện realtime cuối cùng B nhận: tổng = 2 (A–B) + 1 (C–B), không tính tin B tự gửi
    expect(pushedToB.at(-1)).toEqual({ conversationId: cb, unread: 1, totalUnread: 3 });
    const r = await list(b);
    const byId = Object.fromEntries(r.body.items.map((x: { id: number; unread: number }) => [x.id, x.unread]));
    expect(byId).toEqual({ [ab]: 2, [cb]: 1 });
    expect(r.body.totalUnread).toBe(3);
    // A có 1 tin chưa đọc (của B), không tính 2 tin của chính A
    expect((await list(a)).body.totalUnread).toBe(1);
  });
});

describe('T-UNR-02: đánh dấu đã đọc; mốc không lùi (AC-TB01-2, UC-11 2a)', () => {
  it('B đọc tới tin mới nhất → unread 0 và các tab của B nhận unread:update; gửi mốc cũ hơn không làm unread tăng lại', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    const sa = await connect(a);
    const ids = [await send(sa, id, '1'), await send(sa, id, '2'), await send(sa, id, '3')];
    const otherTabOfB = await connect(b);
    const pushed = waitFor<UnreadUpdatePayload>(otherTabOfB, 'unread:update');

    const r1 = await markRead(b, id, ids[2]);
    expect(r1.status).toBe(200);
    expect(r1.body).toEqual({ conversationId: id, unread: 0, totalUnread: 0 });
    expect(await pushed).toEqual({ conversationId: id, unread: 0, totalUnread: 0 });

    const r2 = await markRead(b, id, ids[0]); // mốc cũ hơn
    expect(r2.status).toBe(200);
    expect(r2.body.unread).toBe(0);
    const [cursor] = await t.query<{ v: number }>(
      'SELECT last_read_message_id AS v FROM message_read_cursors WHERE conversation_id = ? AND user_id = ?',
      [id, b.id],
    );
    expect(cursor?.v).toBe(ids[2]);

    // Tin mới sau khi đã đọc → unread 1
    await send(sa, id, '4');
    expect((await list(b)).body.totalUnread).toBe(1);
  });

  it('AC-TB01-3: đăng xuất rồi đăng nhập lại → số chưa đọc vẫn đúng (mốc lưu ở máy chủ)', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    const sa = await connect(a);
    const ids = [await send(sa, id, '1'), await send(sa, id, '2')];
    await markRead(b, id, ids[0]);
    await supertest(t.server).post('/api/auth/logout').set('Cookie', b.cookie).expect(204);
    const login = await supertest(t.server).post('/api/auth/login').send({ username: userB.username, password: userB.password });
    const cookie = (login.headers['set-cookie'] as unknown as string[])[0]!.split(';')[0]!;
    const r = await supertest(t.server).get('/api/conversations').set('Cookie', cookie);
    expect(r.body.totalUnread).toBe(1);
  });
});

describe('T-UNR-03: đếm tối đa 100 mỗi hội thoại', () => {
  it('150 tin chưa đọc → unread = 100', async () => {
    const id = await openDirect(t, a.cookie, b.id);
    // Chèn trực tiếp cho nhanh; đường gửi tin đã được kiểm tra ở realtime/message.test.ts
    let lastId = 0;
    for (let i = 0; i < 150; i++) {
      const [row] = await t.query<{ id: number }>(
        `INSERT INTO messages (conversation_id, sender_id, type, content, client_msg_id) VALUES (?, ?, 'text', ?, ?) RETURNING id`,
        [id, a.id, `tin ${i}`, randomUUID()],
      );
      lastId = Number(row!.id);
    }
    await t.query(`UPDATE conversations SET last_message_id = ?, last_message_at = ? WHERE id = ?`, [
      lastId,
      new Date().toISOString(),
      id,
    ]);
    const r = await list(b);
    expect(r.body.items[0].unread).toBe(100);
    expect(r.body.totalUnread).toBe(100);
  });
});

describe('T-UNR-04: mốc đọc không thuộc hội thoại → 400 INVALID_READ_CURSOR', () => {
  it('tin của hội thoại khác, tin không tồn tại, giá trị sai kiểu', async () => {
    const ab = await openDirect(t, a.cookie, b.id);
    const cb = await openDirect(t, c.cookie, b.id);
    const sc = await connect(c);
    const otherMsg = await send(sc, cb, 'tin ở hội thoại C–B');
    const r1 = await markRead(b, ab, otherMsg);
    expect(r1.status).toBe(400);
    expect(r1.body.error.code).toBe('INVALID_READ_CURSOR');
    expect((await markRead(b, ab, 999999)).body.error.code).toBe('INVALID_READ_CURSOR');
    expect((await markRead(b, ab, 'abc')).status).toBe(400);
    expect((await markRead(b, ab, -1)).status).toBe(400);
  });
});
