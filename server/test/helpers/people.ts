/** Dựng nhanh nhiều tài khoản đã đăng nhập (dữ liệu giả) và kết nối socket cho test nhóm. */
import { randomUUID } from 'node:crypto';
import supertest from 'supertest';
import type { Socket } from 'socket.io-client';
import type { SendAck } from '@chat/shared';
import { registerAndLogin, type TestUser } from './factories';
import { connectOrThrow, emitWithAck } from './socketClient';
import type { TestServer } from './testServer';

export type Person = { id: number; cookie: string; name: string };

export async function people<const T extends readonly TestUser[]>(
  t: TestServer,
  users: T,
): Promise<{ [K in keyof T]: Person }> {
  const out: Person[] = [];
  for (const u of users) {
    const r = await registerAndLogin(t, u);
    out.push({ id: r.user.id, cookie: r.cookie, name: u.displayName });
  }
  return out as { [K in keyof T]: Person };
}

export function http(t: TestServer, p: Person) {
  const with$ = (req: supertest.Test) => req.set('Cookie', p.cookie);
  return {
    get: (path: string) => with$(supertest(t.server).get(path)),
    post: (path: string, body?: object) => with$(supertest(t.server).post(path)).send(body),
    patch: (path: string, body: object) => with$(supertest(t.server).patch(path)).send(body),
    del: (path: string) => with$(supertest(t.server).delete(path)),
  };
}

export async function sendText(s: Socket, conversationId: number, content: string): Promise<SendAck> {
  return emitWithAck<SendAck>(s, 'message:send', { conversationId, content, clientMessageId: randomUUID() });
}

export function socketPool(t: TestServer) {
  const opened: Socket[] = [];
  return {
    async connect(p: Person): Promise<Socket> {
      const s = await connectOrThrow(t.url, p.cookie);
      opened.push(s);
      return s;
    },
    closeAll: () => opened.splice(0).forEach((s) => s.close()),
  };
}
