/** Tạo tài khoản và đăng nhập nhanh trong test. Dữ liệu giả, không phải dữ liệu thật. */
import { expect } from 'vitest';
import supertest from 'supertest';
import type { TestServer } from './testServer';

export type TestUser = { username: string; password: string; displayName: string };

export const userA: TestUser = { username: 'an.nguyen', password: 'matkhau123', displayName: 'An Nguyễn' };
export const userB: TestUser = { username: 'binh.tran', password: 'matkhau456', displayName: 'Bình Trần' };
/** Người thứ ba – dùng làm "người ngoài cuộc" E trong test bảo mật (AT-06) */
export const userC: TestUser = { username: 'cuong.le', password: 'matkhau789', displayName: 'Cường Lê' };
export const userD: TestUser = { username: 'dung.pham', password: 'matkhau321', displayName: 'Dũng Phạm' };
export const userE: TestUser = { username: 'em.vo', password: 'matkhau654', displayName: 'Em Võ' };

export async function register(t: TestServer, u: TestUser) {
  const res = await supertest(t.server).post('/api/auth/register').send(u);
  expect(res.status).toBe(201);
  return res.body.user as { id: number; username: string; displayName: string };
}

/** Lấy giá trị "sid=..." từ Set-Cookie của phản hồi */
export function sidCookie(res: supertest.Response): string {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  const sid = raw?.find((c) => c.startsWith('sid='));
  if (!sid) throw new Error('Không có cookie sid');
  return sid.split(';')[0]!;
}

export async function login(t: TestServer, username: string, password: string): Promise<string> {
  const res = await supertest(t.server).post('/api/auth/login').send({ username, password });
  expect(res.status).toBe(200);
  return sidCookie(res);
}

export async function registerAndLogin(t: TestServer, u: TestUser) {
  const user = await register(t, u);
  const cookie = await login(t, u.username, u.password);
  return { user, cookie };
}

export const countRows = async (
  t: TestServer,
  table: 'users' | 'sessions' | 'conversations' | 'conversation_members' | 'messages' | 'message_read_cursors',
): Promise<number> => Number((await t.query<{ n: number }>(`SELECT count(*) AS n FROM ${table}`))[0]!.n);

/** A8 – mở/tạo hội thoại 1-1, trả id hội thoại */
export async function openDirect(t: TestServer, cookie: string, userId: number): Promise<number> {
  const res = await supertest(t.server).post('/api/conversations/direct').set('Cookie', cookie).send({ userId });
  expect([200, 201]).toContain(res.status);
  return res.body.conversation.id as number;
}

/** A13 – tạo nhóm, trả id */
export async function createGroup(t: TestServer, cookie: string, name: string, memberIds: number[]): Promise<number> {
  const res = await supertest(t.server).post('/api/conversations/group').set('Cookie', cookie).send({ name, memberIds });
  expect(res.status).toBe(201);
  return res.body.conversation.id as number;
}
