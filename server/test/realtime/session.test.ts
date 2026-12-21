/**
 * Phiên và kênh realtime – T-WS-05, T-WS-06, T-WS-07, T-WS-09 (LLD 3.12; HLD 3.5, ADR-03).
 */
import { afterEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import { login, registerAndLogin, userA } from '../helpers/factories';
import { connectSocket, waitFor } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
const opened: Socket[] = [];
afterEach(async () => {
  opened.splice(0).forEach((s) => s.close());
  await t.close();
});

async function mustConnect(url: string, cookie: string): Promise<Socket> {
  const r = await connectSocket(url, { cookie });
  if ('error' in r) throw new Error(`Không kết nối được: ${r.error.message}`);
  opened.push(r.socket);
  return r.socket;
}

describe('T-WS-05: bắt tay bị từ chối', () => {
  it('không có cookie → SESSION_INVALID', async () => {
    t = await startTestServer();
    const r = await connectSocket(t.url);
    expect('error' in r && r.error.data?.code).toBe('SESSION_INVALID');
  });

  it('cookie của phiên đã đăng xuất → SESSION_INVALID', async () => {
    t = await startTestServer();
    const { cookie } = await registerAndLogin(t, userA);
    await supertest(t.server).post('/api/auth/logout').set('Cookie', cookie).expect(204);
    const r = await connectSocket(t.url, { cookie });
    expect('error' in r && r.error.data?.code).toBe('SESSION_INVALID');
  });

  it('Origin lạ → ORIGIN_NOT_ALLOWED, kể cả khi phiên hợp lệ', async () => {
    t = await startTestServer();
    const { cookie } = await registerAndLogin(t, userA);
    const r = await connectSocket(t.url, { cookie, origin: 'https://trang-la.example' });
    expect('error' in r && r.error.data?.code).toBe('ORIGIN_NOT_ALLOWED');
  });

  it('phiên hợp lệ, đúng Origin → kết nối được', async () => {
    t = await startTestServer();
    const { cookie } = await registerAndLogin(t, userA);
    const s = await mustConnect(t.url, cookie);
    expect(s.connected).toBe(true);
  });
});

describe('T-WS-06: đăng xuất ngắt ngay kết nối realtime của phiên', () => {
  it('nhận session:ended { reason: "logout" } rồi bị ngắt; phiên khác của cùng người vẫn kết nối', async () => {
    t = await startTestServer();
    const { cookie: c1 } = await registerAndLogin(t, userA);
    const c2 = await login(t, userA.username, userA.password);
    const s1 = await mustConnect(t.url, c1);
    const s2 = await mustConnect(t.url, c2);

    const ended = waitFor<{ reason: string }>(s1, 'session:ended');
    const disconnected = waitFor<string>(s1, 'disconnect');
    await supertest(t.server).post('/api/auth/logout').set('Cookie', c1).expect(204);

    expect(await ended).toEqual({ reason: 'logout' });
    expect(await disconnected).toBe('io server disconnect');
    await new Promise((r) => setTimeout(r, 200));
    expect(s2.connected).toBe(true);
  });
});

describe('T-WS-07: phiên hết hạn thì máy chủ tự ngắt đúng lúc', () => {
  it('nhận session:ended { reason: "expired" } rồi bị ngắt', async () => {
    t = await startTestServer({ ttlHours: 1.5 / 3600 }); // phiên dài 1,5 giây
    const { cookie } = await registerAndLogin(t, userA);
    const s = await mustConnect(t.url, cookie);
    const ended = waitFor<{ reason: string }>(s, 'session:ended', 5000);
    const disconnected = waitFor<string>(s, 'disconnect', 5000);
    expect(await ended).toEqual({ reason: 'expired' });
    expect(await disconnected).toBe('io server disconnect');
    expect((await supertest(t.server).get('/api/me').set('Cookie', cookie)).status).toBe(401);
  });
});

describe('T-WS-09: chỉ chấp nhận WebSocket (ADR-03)', () => {
  it('kết nối bằng long-polling bị từ chối', async () => {
    t = await startTestServer();
    const { cookie } = await registerAndLogin(t, userA);
    const r = await connectSocket(t.url, { cookie, transports: ['polling'] });
    expect('error' in r).toBe(true);
  });
});
