/**
 * TK-06 tìm người dùng – T-USR-01 đến T-USR-03 (LLD 3.12).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { register, registerAndLogin, userA, userB } from '../helpers/factories';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
let cookieB: string;
beforeEach(async () => {
  t = await startTestServer();
  await register(t, { ...userA, displayName: 'Nguyễn Văn An' });
  await register(t, { username: 'an.le', password: 'matkhau123', displayName: 'Ân Lê' });
  ({ cookie: cookieB } = await registerAndLogin(t, userB));
});
afterEach(async () => {
  await t.close();
});

const search = (cookie: string, q: string) =>
  supertest(t.server).get('/api/users').query({ q }).set('Cookie', cookie);

describe('A7 GET /api/users?q= (TK-06)', () => {
  it('T-USR-01: "NGUYỄN" và "AN.NG" đều ra an.nguyen (không phân biệt hoa thường)', async () => {
    for (const q of ['NGUYỄN', 'AN.NG', 'văn AN']) {
      const res = await search(cookieB, q);
      expect(res.status).toBe(200);
      expect(res.body.items.map((u: { username: string }) => u.username)).toContain('an.nguyen');
    }
  });

  it('có phân biệt dấu: "ân" ra "Ân Lê", "nguyen" (không dấu) không ra theo tên hiển thị (SRS TK-06 R4)', async () => {
    const withMark = await search(cookieB, 'ân');
    expect(withMark.body.items.map((u: { username: string }) => u.username)).toEqual(['an.le']);
    // "nguyen" vẫn khớp tên đăng nhập an.nguyen (R1: tên đăng nhập HOẶC tên hiển thị)
    const plain = await search(cookieB, 'nguyen');
    expect(plain.body.items.map((u: { username: string }) => u.username)).toEqual(['an.nguyen']);
  });

  it('không trả về chính mình (AC-TK06-3)', async () => {
    const cookieA = (await supertest(t.server).post('/api/auth/login').send(userA)).headers['set-cookie']!;
    const res = await supertest(t.server)
      .get('/api/users')
      .query({ q: 'an.nguyen' })
      .set('Cookie', (cookieA as unknown as string[])[0]!.split(';')[0]!);
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
  });

  it('tối đa 20 kết quả', async () => {
    for (let i = 0; i < 21; i++) {
      await register(t, { username: `nv.${String(i).padStart(2, '0')}`, password: 'matkhau123', displayName: `Nhân viên ${i}` });
    }
    const res = await search(cookieB, 'nv.');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(20);
  });

  it('T-USR-02: q = "a" → 400 SEARCH_TOO_SHORT; "%" và "_" được thoát, không trả tất cả', async () => {
    const short = await search(cookieB, ' a ');
    expect(short.status).toBe(400);
    expect(short.body.error).toMatchObject({ code: 'SEARCH_TOO_SHORT', messageKey: 'I-TK06-2' });
    expect((await search(cookieB, '')).status).toBe(400);

    for (const q of ['%%', '__', '%_']) {
      const res = await search(cookieB, q);
      expect(res.status).toBe(200);
      expect(res.body.items).toEqual([]);
    }
    // "_" trong tên đăng nhập vẫn tìm đúng nghĩa đen
    await register(t, { username: 'thu_ha', password: 'matkhau123', displayName: 'Thu Hà' });
    const lit = await search(cookieB, 'u_h');
    expect(lit.body.items.map((u: { username: string }) => u.username)).toEqual(['thu_ha']);
  });

  it('T-USR-03: phản hồi chỉ có id, username, displayName (AP-04)', async () => {
    const res = await search(cookieB, 'an');
    expect(res.body.items.length).toBeGreaterThan(0);
    for (const u of res.body.items) {
      expect(Object.keys(u).sort()).toEqual(['displayName', 'id', 'username']);
    }
  });

  it('chưa đăng nhập → 401', async () => {
    const res = await supertest(t.server).get('/api/users').query({ q: 'an' });
    expect(res.status).toBe(401);
  });
});
