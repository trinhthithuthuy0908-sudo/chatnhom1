/**
 * AT-06 / NFR-04: người thứ ba E (đã đăng nhập hợp lệ nhưng KHÔNG thuộc hội thoại A–B)
 * không đọc, không ghi, không nghe được hội thoại A–B. T-SEC-01, 02, 03, 05, 06 (LLD 3.12).
 *
 * Mã trạng thái: 404 CONVERSATION_NOT_FOUND, phản hồi GIỐNG HỆT hội thoại không tồn tại
 * (SRS GR-03; LLD C-06, OQ-45; CLAUDE.md quy tắc 3) – không dùng 403 để không lộ hội thoại có tồn tại.
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import type { SendAck } from '@chat/shared';
import { countRows, createGroup, openDirect, registerAndLogin, userA, userB, userC, userD } from '../helpers/factories';
import { collect, connectOrThrow, emitWithAck, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';

type U = { id: number; cookie: string };
let t: TestServer;
let a: U, b: U, e: U;
let convId: number;
const opened: Socket[] = [];

beforeEach(async () => {
  t = await startTestServer();
  const [ra, rb, re] = [await registerAndLogin(t, userA), await registerAndLogin(t, userB), await registerAndLogin(t, userC)];
  a = { id: ra.user.id, cookie: ra.cookie };
  b = { id: rb.user.id, cookie: rb.cookie };
  e = { id: re.user.id, cookie: re.cookie };
  convId = await openDirect(t, a.cookie, b.id);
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
const sendAck = (s: Socket, payload: Record<string, unknown>) =>
  emitWithAck<SendAck>(s, 'message:send', { content: 'x', clientMessageId: randomUUID(), ...payload });

describe('T-SEC-01: E gọi REST vào hội thoại A–B → 404, giống hệt hội thoại không tồn tại', () => {
  const MISSING = 987654;
  const calls: [string, (id: number) => supertest.Test][] = [
    ['A10 GET /:id', (id) => supertest(t.server).get(`/api/conversations/${id}`).set('Cookie', e.cookie)],
    ['A11 GET /:id/messages', (id) => supertest(t.server).get(`/api/conversations/${id}/messages`).set('Cookie', e.cookie)],
    [
      'A11 GET /:id/messages?before=999',
      (id) => supertest(t.server).get(`/api/conversations/${id}/messages?before=999`).set('Cookie', e.cookie),
    ],
    [
      'A12 POST /:id/read',
      (id) => supertest(t.server).post(`/api/conversations/${id}/read`).set('Cookie', e.cookie).send({ lastReadMessageId: 1 }),
    ],
  ];

  for (const [name, call] of calls) {
    it(`${name}: 404 CONVERSATION_NOT_FOUND (E-CH02-03), không phải 403, cùng nội dung với id không tồn tại`, async () => {
      const sa = await connect(a);
      await sendAck(sa, { conversationId: convId, content: 'bí mật của A và B' });

      const outsider = await call(convId);
      const missing = await call(MISSING);
      expect(outsider.status).toBe(404);
      expect(outsider.status).not.toBe(403);
      expect(outsider.body).toEqual({
        error: {
          code: 'CONVERSATION_NOT_FOUND',
          messageKey: 'E-CH02-03',
          message: 'Không tìm thấy hội thoại hoặc bạn không có quyền truy cập.',
        },
      });
      expect(missing.status).toBe(outsider.status);
      expect(missing.body).toEqual(outsider.body);
      expect(JSON.stringify(outsider.body)).not.toContain('bí mật');
    });
  }

  it('A9 của E không có hội thoại A–B; mốc đọc của A, B không đổi sau yêu cầu A12 của E', async () => {
    const sa = await connect(a);
    const ack = await sendAck(sa, { conversationId: convId, content: 'tin' });
    await supertest(t.server)
      .post(`/api/conversations/${convId}/read`)
      .set('Cookie', e.cookie)
      .send({ lastReadMessageId: ack.ok ? ack.message.id : 1 })
      .expect(404);
    expect((await supertest(t.server).get('/api/conversations').set('Cookie', e.cookie)).body.items).toEqual([]);
    expect(
      (await t.query('SELECT count(*) AS n FROM message_read_cursors WHERE user_id = ?', [e.id]))[0],
    ).toEqual({ n: 0 });
  });
});

describe('T-SEC-02: E gửi message:send vào hội thoại A–B → bị từ chối, CSDL không đổi', () => {
  it('ack CONVERSATION_NOT_FOUND; không có dòng messages mới; A, B không nhận gì', async () => {
    const sa = await connect(a);
    const sb = await connect(b);
    const se = await connect(e);
    const gotA = collect(sa, 'message:new');
    const gotB = collect(sb, 'message:new');
    const unreadB = collect(sb, 'unread:update');

    const ack = await sendAck(se, { conversationId: convId, content: 'E chen ngang' });
    expect(ack).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
    // Hội thoại không tồn tại: cùng một phản hồi
    expect(await sendAck(se, { conversationId: 987654 })).toEqual(ack);

    await sleep(200);
    expect(await countRows(t, 'messages')).toBe(0);
    expect(gotA).toHaveLength(0);
    expect(gotB).toHaveLength(0);
    expect(unreadB).toHaveLength(0);
  });

  it('E dùng lại clientMessageId mà A đã dùng → vẫn bị từ chối, không lấy được tin của A', async () => {
    const sa = await connect(a);
    const se = await connect(e);
    const clientMessageId = randomUUID();
    const first = await sendAck(sa, { conversationId: convId, content: 'tin của A', clientMessageId });
    expect(first.ok).toBe(true);
    const probe = await sendAck(se, { conversationId: convId, content: 'dò', clientMessageId });
    expect(probe).toEqual({ ok: false, error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' } });
    expect(await countRows(t, 'messages')).toBe(1);
  });
});

describe('T-SEC-03: phòng Socket.IO – E không vào được và không nghe được hội thoại A–B', () => {
  it('kết nối của E chỉ ở phòng riêng (socket id, user:E, session:E); không có phòng theo hội thoại', async () => {
    const se = await connect(e);
    const serverSocket = t.io.sockets.sockets.get(se.id!)!;
    const rooms = [...serverSocket.rooms].filter((r) => r !== se.id).sort();
    expect(rooms).toHaveLength(2);
    expect(rooms[1]).toBe(`user:${e.id}`);
    expect(rooms[0]).toMatch(/^session:[0-9a-f-]{36}$/);
  });

  it('E cố "join" phòng hội thoại bằng mọi tên sự kiện → máy chủ không xử lý, phòng không đổi, E không nhận tin nào', async () => {
    const sa = await connect(a);
    const sb = await connect(b);
    const se = await connect(e);
    const gotE = collect(se, 'message:new');
    const unreadE = collect(se, 'unread:update');
    const serverSocket = t.io.sockets.sockets.get(se.id!)!;
    const roomsBefore = [...serverSocket.rooms].sort();

    for (const ev of ['join', 'conversation:join', 'room:join', 'subscribe']) {
      se.emit(ev, { conversationId: convId, room: `conversation:${convId}` });
      se.emit(ev, `user:${b.id}`);
    }
    await sleep(100);
    expect([...serverSocket.rooms].sort()).toEqual(roomsBefore);
    expect(roomsBefore).toHaveLength(3); // socket id, user:E, session:E
    expect(serverSocket.rooms.has(`user:${a.id}`)).toBe(false);
    expect(serverSocket.rooms.has(`user:${b.id}`)).toBe(false);

    // A và B nhắn nhau trong khi E đang kết nối
    const gotB = waitFor(sb, 'message:new');
    await sendAck(sa, { conversationId: convId, content: 'A → B' });
    await gotB;
    const gotA = waitFor(sa, 'message:new');
    await sendAck(sb, { conversationId: convId, content: 'B → A' });
    await gotA;
    await sleep(200);
    expect(gotE).toHaveLength(0);
    expect(unreadE).toHaveLength(0);
  });
});

describe('T-SEC-05: không tin senderId do client gửi (LLD C-08; AP-11)', () => {
  it('payload kèm senderId / sender / userId của B → tin vẫn lưu với sender_id = A (người của phiên)', async () => {
    const sa = await connect(a);
    const sb = await connect(b);
    const gotB = waitFor<{ message: { sender: { id: number } } }>(sb, 'message:new');
    const ack = await sendAck(sa, {
      conversationId: convId,
      content: 'giả danh B',
      senderId: b.id,
      sender: { id: b.id },
      userId: b.id,
    });
    expect(ack.ok && ack.message.sender?.id).toBe(a.id);
    expect((await gotB).message.sender.id).toBe(a.id);
    expect(await t.query('SELECT sender_id FROM messages')).toEqual([{ sender_id: a.id }]);
  });

  it('E gửi kèm senderId của A vào hội thoại A–B → vẫn bị từ chối (danh tính chỉ lấy từ phiên)', async () => {
    const se = await connect(e);
    const ack = await sendAck(se, { conversationId: convId, senderId: a.id });
    expect(ack.ok).toBe(false);
    expect(await countRows(t, 'messages')).toBe(0);
  });
});

describe('T-SEC-06: nhật ký từ chối không chứa nội dung tin, mật khẩu hay chuỗi phiên', () => {
  it('có dòng access_denied cho REST và socket; không lộ dữ liệu nhạy cảm', async () => {
    const se = await connect(e);
    await supertest(t.server).get(`/api/conversations/${convId}/messages`).set('Cookie', e.cookie).expect(404);
    await sendAck(se, { conversationId: convId, content: 'NOI_DUNG_BI_MAT_123' });

    const denied = t.logs.filter((l) => l.includes('"access_denied"'));
    expect(denied.length).toBeGreaterThanOrEqual(2);
    expect(denied.some((l) => l.includes('"via":"message:send"'))).toBe(true);
    const all = t.logs.join('\n');
    expect(all).not.toContain('NOI_DUNG_BI_MAT_123');
    expect(all).not.toContain(userC.password);
    expect(all).not.toContain(e.cookie.slice(4));
  });
});

describe('Phiên đã đăng xuất không gửi được tin qua socket', () => {
  it('đăng xuất → socket bị ngắt ngay, không còn kênh để gửi tin', async () => {
    const sa = await connect(a);
    const ended = waitFor(sa, 'session:ended');
    await supertest(t.server).post('/api/auth/logout').set('Cookie', a.cookie).expect(204);
    await ended;
    await sleep(50);
    expect(sa.connected).toBe(false);
    expect(await countRows(t, 'messages')).toBe(0);
  });
});

describe('T-SEC-04: E (ngoài nhóm) gọi API nhóm A14–A17 → 404, không phải 403, giống hệt nhóm không tồn tại', () => {
  let groupId: number;
  let d: U;
  beforeEach(async () => {
    const rd = await registerAndLogin(t, userD);
    d = { id: rd.user.id, cookie: rd.cookie };
    groupId = await createGroup(t, a.cookie, 'Phòng Kế hoạch', [b.id, d.id]);
  });

  const groupCalls: [string, (id: number) => supertest.Test][] = [
    ['A10 GET /:id', (id) => supertest(t.server).get(`/api/conversations/${id}`).set('Cookie', e.cookie)],
    ['A11 GET /:id/messages', (id) => supertest(t.server).get(`/api/conversations/${id}/messages`).set('Cookie', e.cookie)],
    ['A14 PATCH /:id', (id) => supertest(t.server).patch(`/api/conversations/${id}`).set('Cookie', e.cookie).send({ name: 'Bị chiếm' })],
    [
      'A15 POST /:id/members (E tự thêm mình)',
      (id) => supertest(t.server).post(`/api/conversations/${id}/members`).set('Cookie', e.cookie).send({ userId: e.id }),
    ],
    ['A16 DELETE /:id/members/:userId', (id) => supertest(t.server).delete(`/api/conversations/${id}/members/${b.id}`).set('Cookie', e.cookie)],
    ['A17 POST /:id/leave', (id) => supertest(t.server).post(`/api/conversations/${id}/leave`).set('Cookie', e.cookie)],
  ];

  for (const [name, call] of groupCalls) {
    it(`${name}: 404 CONVERSATION_NOT_FOUND, body giống hệt id không tồn tại; nhóm không đổi`, async () => {
      const outsider = await call(groupId);
      const missing = await call(987654);
      expect(outsider.status).toBe(404);
      expect(outsider.body.error.code).toBe('CONVERSATION_NOT_FOUND');
      expect(missing.status).toBe(404);
      expect(missing.body).toEqual(outsider.body);
      const members = await t.query('SELECT user_id FROM conversation_members WHERE conversation_id = ? ORDER BY user_id', [
        groupId,
      ]);
      expect(members).toEqual([a.id, b.id, d.id].sort((x, y) => x - y).map((user_id) => ({ user_id })));
      expect((await t.query('SELECT name FROM conversations WHERE id = ?', [groupId]))[0]).toEqual({ name: 'Phòng Kế hoạch' });
      expect(await countRows(t, 'messages')).toBe(0);
    });
  }

  it('phòng Socket.IO: E không vào được phòng nào của nhóm và không nhận sự kiện nhóm (tin, thêm/xóa, đổi tên)', async () => {
    const sa = await connect(a);
    const se = await connect(e);
    const serverSocket = t.io.sockets.sockets.get(se.id!)!;
    const roomsBefore = [...serverSocket.rooms].sort();
    for (const ev of ['join', 'conversation:join', 'group:join', 'subscribe']) se.emit(ev, { conversationId: groupId });
    const eEvents = ['message:new', 'member:changed', 'conversation:updated', 'conversation:removed', 'unread:update'].map(
      (ev) => collect(se, ev),
    );

    await sendAck(sa, { conversationId: groupId, content: 'tin nhóm' });
    await supertest(t.server).post(`/api/conversations/${groupId}/members`).set('Cookie', a.cookie).send({ userId: b.id }).expect(409); // thêm trùng → 409, không phát gì
    await supertest(t.server).patch(`/api/conversations/${groupId}`).set('Cookie', a.cookie).send({ name: 'Tên mới' }).expect(200);
    await supertest(t.server).delete(`/api/conversations/${groupId}/members/${d.id}`).set('Cookie', a.cookie).expect(204);
    await sleep(200);

    expect([...serverSocket.rooms].sort()).toEqual(roomsBefore);
    expect(eEvents.map((x) => x.length)).toEqual([0, 0, 0, 0, 0]);
    expect((await sendAck(se, { conversationId: groupId })).ok).toBe(false);
  });

  it('người vừa bị xóa (D) mất quyền ngay ở REST lẫn socket; phòng của D không đổi', async () => {
    const sd = await connect(d);
    const serverSocket = t.io.sockets.sockets.get(sd.id!)!;
    const roomsBefore = [...serverSocket.rooms].sort();
    await supertest(t.server).delete(`/api/conversations/${groupId}/members/${d.id}`).set('Cookie', a.cookie).expect(204);
    const r = await supertest(t.server).get(`/api/conversations/${groupId}/messages`).set('Cookie', d.cookie);
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe('CONVERSATION_NOT_FOUND');
    expect(await sendAck(sd, { conversationId: groupId })).toEqual({
      ok: false,
      error: { code: 'CONVERSATION_NOT_FOUND', messageKey: 'E-CH02-03' },
    });
    expect([...serverSocket.rooms].sort()).toEqual(roomsBefore);
  });
});
