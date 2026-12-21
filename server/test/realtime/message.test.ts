/**
 * Gửi/nhận tin realtime qua WebSocket với HAI client thật – CH-02 (T-WS-01 đến T-WS-04; LLD 3.7.2, 3.8.1).
 * Mỗi test dựng máy chủ thật (Express + Socket.IO) trên cổng ngẫu nhiên, client là socket.io-client
 * chỉ dùng transport 'websocket'.
 */
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import type { MessageNewPayload, SendAck, UnreadUpdatePayload } from '@chat/shared';
import { countRows, openDirect, registerAndLogin, userA, userB } from '../helpers/factories';
import { collect, connectOrThrow, connectSocket, emitWithAck, sleep, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
const opened: Socket[] = [];
let a: { id: number; cookie: string };
let b: { id: number; cookie: string };
let convId: number;

async function connect(cookie: string): Promise<Socket> {
  const s = await connectOrThrow(t.url, cookie);
  opened.push(s);
  return s;
}

const send = (s: Socket, content: string, extra: Record<string, unknown> = {}) =>
  emitWithAck<SendAck>(s, 'message:send', { conversationId: convId, content, clientMessageId: randomUUID(), ...extra });

beforeEach(async () => {
  t = await startTestServer();
  const ra = await registerAndLogin(t, userA);
  const rb = await registerAndLogin(t, userB);
  a = { id: ra.user.id, cookie: ra.cookie };
  b = { id: rb.user.id, cookie: rb.cookie };
  convId = await openDirect(t, a.cookie, b.id);
});

afterEach(async () => {
  opened.splice(0).forEach((s) => s.close());
  await t.close();
});

describe('Kênh truyền là WebSocket thật (HLD ADR-03; không dùng long-polling)', () => {
  it('cả phía client lẫn phía máy chủ đều đang dùng transport "websocket" ngay từ đầu', async () => {
    const sa = await connect(a.cookie);
    expect(sa.io.engine.transport.name).toBe('websocket');
    const serverSide = t.io.sockets.sockets.get(sa.id!);
    expect(serverSide?.conn.transport.name).toBe('websocket');
    // Không có nâng cấp từ polling: transport ban đầu đã là websocket
    expect(serverSide?.conn.upgraded).toBe(false);
  });

  it('yêu cầu HTTP long-polling tới /api/socket.io bị máy chủ từ chối (400)', async () => {
    const res = await supertest(t.server).get('/api/socket.io/?EIO=4&transport=polling').set('Origin', 'http://localhost:3000');
    expect(res.status).toBe(400);
  });

  it('T-RT-04: đường dẫn cũ /socket.io không còn kênh realtime; /api/socket.io kết nối được (LLD 3.5.1 bản 0.3)', async () => {
    const old = await connectSocket(t.url, { cookie: a.cookie, path: '/socket.io' });
    expect('error' in old).toBe(true);
    const cur = await connect(a.cookie);
    expect(cur.connected).toBe(true);
  });
});

describe('T-WS-01: A gửi, B nhận realtime đúng từng ký tự (AC-CH02-1)', () => {
  it('tin 2 dòng có dấu: ack ok, B nhận message:new giống hệt; người gửi lấy từ phiên', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const content = 'Chào bạn, hôm nay họp lúc 9 giờ nhé!\nTiếng Việt: ắ ặ ỗ ữ ỹ Đ';
    const gotB = waitFor<MessageNewPayload>(sb, 'message:new');

    const ack = await send(sa, content);
    expect(ack.ok).toBe(true);
    if (!ack.ok) return;
    expect(ack.duplicate).toBe(false);
    expect(ack.message.content).toBe(content);
    expect(ack.message.sender).toEqual({ id: a.id, username: userA.username, displayName: userA.displayName });

    const { message } = await gotB;
    expect(message.id).toBe(ack.message.id);
    expect(message.content).toBe(content);
    expect(message.content.split('\n')).toHaveLength(2);
    expect(message.sender?.id).toBe(a.id);
    // clientMessageId chỉ gửi cho chính người gửi (LLD 3.4.2)
    expect(message.clientMessageId).toBeNull();
  });

  it('tin ĐÃ NẰM TRONG CSDL tại thời điểm B nhận message:new (lưu trước rồi mới phát)', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const seenInDbWhenReceived = new Promise<unknown>((resolve) => {
      sb.once('message:new', (p: MessageNewPayload) => {
        // Đọc CSDL ngay trong lúc xử lý sự kiện
        resolve(t.query('SELECT id, content, sender_id FROM messages WHERE id = ?', [p.message.id]).then((r) => r[0]));
      });
    });
    const ack = await send(sa, 'lưu trước, phát sau');
    expect(ack.ok).toBe(true);
    expect(await seenInDbWhenReceived).toEqual({
      id: ack.ok ? ack.message.id : -1,
      content: 'lưu trước, phát sau',
      sender_id: a.id,
    });
  });

  it('nếu lưu CSDL thất bại thì KHÔNG phát gì và ack báo lỗi', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const gotB = collect(sb, 'message:new');
    const original = t.ctx.repos.messages.insertTextIfMember;
    t.ctx.repos.messages.insertTextIfMember = async () => {
      throw new Error('disk I/O error (giả lập)');
    };
    try {
      const ack = await send(sa, 'không được phát');
      expect(ack).toEqual({ ok: false, error: { code: 'INTERNAL_ERROR', messageKey: 'E-GEN-01' } });
    } finally {
      t.ctx.repos.messages.insertTextIfMember = original;
    }
    await sleep(200);
    expect(gotB).toHaveLength(0);
    expect(await countRows(t, 'messages')).toBe(0);
  });

  it('lỗi xảy ra SAU khi INSERT nhưng TRƯỚC khi COMMIT → giao dịch bị hủy, không có dòng nào, không phát gì', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const gotB = collect(sb, 'message:new');
    const original = t.ctx.repos.conversations.setLastMessage;
    t.ctx.repos.conversations.setLastMessage = async () => {
      throw new Error('lỗi giữa giao dịch (giả lập)');
    };
    try {
      const ack = await send(sa, 'phải bị rollback');
      expect(ack.ok).toBe(false);
    } finally {
      t.ctx.repos.conversations.setLastMessage = original;
    }
    await sleep(200);
    expect(gotB).toHaveLength(0);
    expect(await countRows(t, 'messages')).toBe(0);
    // Gửi lại sau đó vẫn bình thường (giao dịch trước đã đóng hẳn)
    expect((await send(sa, 'gửi lại được')).ok).toBe(true);
  });

  it('tab khác của chính người gửi cũng nhận message:new (kèm clientMessageId); B nhận unread:update', async () => {
    const sa1 = await connect(a.cookie);
    const sa2 = await connect(a.cookie); // cùng phiên, tab thứ hai
    const sb = await connect(b.cookie);
    const gotA2 = waitFor<MessageNewPayload>(sa2, 'message:new');
    const gotUnread = waitFor<UnreadUpdatePayload>(sb, 'unread:update');
    const clientMessageId = randomUUID();
    const ack = await emitWithAck<SendAck>(sa1, 'message:send', { conversationId: convId, content: 'xin chào', clientMessageId });
    expect(ack.ok).toBe(true);
    expect((await gotA2).message.clientMessageId).toBe(clientMessageId);
    expect(await gotUnread).toEqual({ conversationId: convId, unread: 1, totalUnread: 1 });
  });

  it('B đang offline: tin vẫn được lưu và B thấy trong lịch sử khi mở lại (CH-02 đầu ra)', async () => {
    const sa = await connect(a.cookie);
    const ack = await send(sa, 'B chưa online');
    expect(ack.ok).toBe(true);
    const res = await supertest(t.server).get(`/api/conversations/${convId}/messages`).set('Cookie', b.cookie);
    expect(res.status).toBe(200);
    expect(res.body.items.map((m: { content: string }) => m.content)).toEqual(['B chưa online']);
  });
});

describe('T-WS-02: độ dài 5.000 ký tự, tin rỗng, emoji (AC-CH02-3, AC-CH02-4)', () => {
  it('đúng 5.000 ký tự → ok; 5.001 → MESSAGE_TOO_LONG (E-CH02-01), không lưu', async () => {
    const sa = await connect(a.cookie);
    const ok = await send(sa, 'ắ'.repeat(5000));
    expect(ok.ok).toBe(true);
    const tooLong = await send(sa, 'ắ'.repeat(5001));
    expect(tooLong).toEqual({ ok: false, error: { code: 'MESSAGE_TOO_LONG', messageKey: 'E-CH02-01' } });
    expect(await countRows(t, 'messages')).toBe(1);
  });

  it('chỉ khoảng trắng / xuống dòng / rỗng → MESSAGE_EMPTY, không lưu', async () => {
    const sa = await connect(a.cookie);
    for (const content of ['', '   ', '\n\n', ' \t\n ']) {
      const ack = await send(sa, content);
      expect(ack).toEqual({ ok: false, error: { code: 'MESSAGE_EMPTY', messageKey: null } });
    }
    expect(await countRows(t, 'messages')).toBe(0);
  });

  it('emoji đếm theo code point: 5.000 emoji gửi được (s.length = 10.000)', async () => {
    const sa = await connect(a.cookie);
    const content = '😀'.repeat(5000);
    expect(content.length).toBe(10000);
    const ack = await send(sa, content);
    expect(ack.ok).toBe(true);
    expect((await send(sa, '😀'.repeat(5001))).ok).toBe(false);
  });

  it('chữ gõ bằng dấu tổ hợp được chuẩn hóa NFC: 5.000 ký tự sau NFC vẫn gửi được', async () => {
    const sa = await connect(a.cookie);
    const decomposed = 'ắ'.normalize('NFD').repeat(5000); // 3 code point mỗi chữ trước NFC
    expect([...decomposed].length).toBe(15000);
    const ack = await send(sa, decomposed);
    expect(ack.ok).toBe(true);
    if (ack.ok) expect(ack.message.content).toBe('ắ'.repeat(5000));
  });

  it('khoảng trắng đầu/cuối và nhiều dòng được giữ nguyên', async () => {
    const sa = await connect(a.cookie);
    const content = '  dòng 1\n\n  dòng 3  ';
    const ack = await send(sa, content);
    expect(ack.ok && ack.message.content).toBe(content);
  });

  it('payload sai (thiếu clientMessageId, conversationId không phải số) → VALIDATION_ERROR', async () => {
    const sa = await connect(a.cookie);
    const r1 = await emitWithAck<SendAck>(sa, 'message:send', { conversationId: convId, content: 'x' });
    expect(r1.ok === false && r1.error.code).toBe('VALIDATION_ERROR');
    const r2 = await emitWithAck<SendAck>(sa, 'message:send', {
      conversationId: String(convId),
      content: 'x',
      clientMessageId: randomUUID(),
    });
    expect(r2.ok === false && r2.error.code).toBe('VALIDATION_ERROR');
    expect(await countRows(t, 'messages')).toBe(0);
  });
});

describe('T-WS-03: gửi lại cùng clientMessageId không tạo tin trùng (LLD 3.9)', () => {
  it('chỉ 1 dòng trong CSDL; lần 2 duplicate: true; B chỉ nhận 1 message:new', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const gotB = collect<MessageNewPayload>(sb, 'message:new');
    const payload = { conversationId: convId, content: 'gửi lại', clientMessageId: randomUUID() };
    const first = await emitWithAck<SendAck>(sa, 'message:send', payload);
    const second = await emitWithAck<SendAck>(sa, 'message:send', payload);
    expect(first.ok && first.duplicate).toBe(false);
    expect(second.ok && second.duplicate).toBe(true);
    expect(second.ok && first.ok && second.message.id).toBe(first.ok ? first.message.id : -1);
    await sleep(200);
    expect(await countRows(t, 'messages')).toBe(1);
    expect(gotB).toHaveLength(1);
  });
});

describe('T-WS-04: nội dung HTML được lưu và gửi nguyên văn (AC-FRS08-4)', () => {
  it('"<b>xin chào</b>" giữ nguyên', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    const gotB = waitFor<MessageNewPayload>(sb, 'message:new');
    await send(sa, '<b>xin chào</b>');
    expect((await gotB).message.content).toBe('<b>xin chào</b>');
  });
});

describe('Thứ tự tin là thứ tự máy chủ ghi nhận (SRS CH-02 R6)', () => {
  it('A và B gửi xen kẽ; cả hai thấy cùng một thứ tự theo id', async () => {
    const sa = await connect(a.cookie);
    const sb = await connect(b.cookie);
    for (let i = 1; i <= 3; i++) {
      await send(sa, `A${i}`);
      await send(sb, `B${i}`);
    }
    const pa = await supertest(t.server).get(`/api/conversations/${convId}/messages`).set('Cookie', a.cookie);
    const pb = await supertest(t.server).get(`/api/conversations/${convId}/messages`).set('Cookie', b.cookie);
    const order = ['A1', 'B1', 'A2', 'B2', 'A3', 'B3'];
    expect(pa.body.items.map((m: { content: string }) => m.content)).toEqual(order);
    expect(pb.body.items.map((m: { content: string }) => m.content)).toEqual(order);
  });
});
