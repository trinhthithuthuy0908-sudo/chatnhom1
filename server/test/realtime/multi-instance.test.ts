/**
 * T-RT-01 → T-RT-03 (LLD 3.12, 3.12.1; HLD ADR-03 (6)): hai máy chủ dùng chung CSDL và Redis adapter, giống
 * Vercel chạy nhiều instance. Người gửi và người nhận nối vào hai máy chủ khác nhau.
 * Chỉ chạy khi có TEST_REDIS_URL; không có thì bỏ qua (skipped).
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ConversationRemovedPayload, MessageNewPayload, SessionEndedPayload, UnreadUpdatePayload } from '@chat/shared';
import { createGroup, openDirect, userA, userB, userC, userD } from '../helpers/factories';
import { http, people, sendText, type Person } from '../helpers/people';
import { collect, connectOrThrow, sleep, waitFor } from '../helpers/socketClient';
import {
  dropTestStore,
  newTestStore,
  startTestServer,
  TEST_REDIS_URL,
  type TestServer,
  type TestStore,
} from '../helpers/testServer';
import type { Socket } from 'socket.io-client';

const run = TEST_REDIS_URL ? describe : describe.skip;

let dir: string;
let store: TestStore;
let s1: TestServer;
let s2: TestServer;
const sockets: Socket[] = [];
let a: Person, b: Person, c: Person, d: Person;

async function on(s: TestServer, p: Person): Promise<Socket> {
  const sock = await connectOrThrow(s.url, p.cookie);
  sockets.push(sock);
  return sock;
}

run('Nhiều máy chủ + Redis adapter', () => {
  beforeEach(async () => {
    dir = mkdtempSync(join(tmpdir(), 'chat-multi-'));
    store = newTestStore(dir);
    s1 = await startTestServer({ store, keepStore: true, redisUrl: TEST_REDIS_URL });
    s2 = await startTestServer({ store, keepStore: true, redisUrl: TEST_REDIS_URL });
    [a, b, c, d] = await people(s1, [userA, userB, userC, userD] as const);
    // Bảo đảm adapter đã đăng ký kênh trước khi phát
    await sleep(200);
  });
  afterEach(async () => {
    sockets.splice(0).forEach((x) => x.close());
    await s1.close();
    await s2.close();
    await dropTestStore(store);
    rmSync(dir, { recursive: true, force: true });
  });

  it('cả hai máy chủ đã bật Redis adapter', () => {
    for (const s of [s1, s2]) expect(s.logs.some((l) => l.includes('"redis_adapter_enabled"'))).toBe(true);
  });

  it('T-RT-01: A nối máy chủ 1, B nối máy chủ 2; A gửi → B nhận message:new và unread:update', async () => {
    const conv = await openDirect(s1, a.cookie, b.id);
    const sa = await on(s1, a);
    const sb = await on(s2, b);
    const gotMsg = waitFor<MessageNewPayload>(sb, 'message:new');
    const gotUnread = waitFor<UnreadUpdatePayload>(sb, 'unread:update');
    const ack = await sendText(sa, conv, 'Xin chào qua hai máy chủ – ắ ặ ỗ');
    expect(ack.ok).toBe(true);
    expect((await gotMsg).message.content).toBe('Xin chào qua hai máy chủ – ắ ặ ỗ');
    expect((await gotUnread).unread).toBe(1);
  });

  it('T-RT-02: B đăng xuất qua máy chủ 1 trong khi socket của B nằm ở máy chủ 2 → socket nhận session:ended rồi bị ngắt', async () => {
    const sb = await on(s2, b);
    const ended = waitFor<SessionEndedPayload>(sb, 'session:ended');
    const disconnected = waitFor(sb, 'disconnect');
    await http(s1, b).post('/api/auth/logout').expect(204);
    expect((await ended).reason).toBe('logout');
    await disconnected;
  });

  it('T-RT-03: trưởng nhóm (máy chủ 1) xóa D (socket ở máy chủ 2) → D nhận conversation:removed, không nhận tin sau đó', async () => {
    const g = await createGroup(s1, a.cookie, 'Nhóm hai máy chủ', [b.id, c.id]);
    await http(s1, a).post(`/api/conversations/${g}/members`, { userId: d.id }).expect(201);
    const sa = await on(s1, a);
    const sd = await on(s2, d);
    const removed = waitFor<ConversationRemovedPayload>(sd, 'conversation:removed');
    await http(s1, a).del(`/api/conversations/${g}/members/${d.id}`).expect(204);
    expect(await removed).toEqual({ conversationId: g, reason: 'removed' });

    const after = collect<MessageNewPayload>(sd, 'message:new');
    expect((await sendText(sa, g, 'sau khi D bị xóa')).ok).toBe(true);
    await sleep(500);
    expect(after).toHaveLength(0);
  });
});
