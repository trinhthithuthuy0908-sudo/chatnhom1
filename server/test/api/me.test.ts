/**
 * TK-04 đổi mật khẩu, TK-05 hồ sơ – T-ME-01 đến T-ME-03 (LLD 3.12).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { registerAndLogin, userA } from '../helpers/factories';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
let cookie: string;
beforeEach(async () => {
  t = await startTestServer();
  ({ cookie } = await registerAndLogin(t, userA));
});
afterEach(async () => {
  await t.close();
});

const loginStatus = async (password: string) =>
  (await supertest(t.server).post('/api/auth/login').send({ username: userA.username, password })).status;

describe('A6 PUT /api/me/password (TK-04)', () => {
  it('T-ME-01: đổi đúng → 204; mật khẩu mới đăng nhập được, mật khẩu cũ bị 401; phiên hiện tại vẫn còn', async () => {
    const res = await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ oldPassword: userA.password, newPassword: 'moi12345' });
    expect(res.status).toBe(204);
    expect(await loginStatus('moi12345')).toBe(200);
    expect(await loginStatus(userA.password)).toBe(401);
    // SRS TK-04 R4: phiên hiện tại giữ nguyên
    expect((await supertest(t.server).get('/api/me').set('Cookie', cookie)).status).toBe(200);
  });

  it('T-ME-02: mật khẩu cũ sai → 400 WRONG_OLD_PASSWORD (không phải 401); mật khẩu không đổi', async () => {
    const res = await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ oldPassword: 'saicu1234', newPassword: 'moi12345' });
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: 'WRONG_OLD_PASSWORD',
      messageKey: 'E-TK04-01',
      message: 'Mật khẩu cũ không đúng.',
      fields: { oldPassword: 'E-TK04-01' },
    });
    expect(await loginStatus(userA.password)).toBe(200);
  });

  it('AC-05.3: mật khẩu mới "abcdefgh" → 400 E-TK02-01; bỏ trống mật khẩu cũ → E-GEN-02', async () => {
    const weak = await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ oldPassword: userA.password, newPassword: 'abcdefgh' });
    expect(weak.status).toBe(400);
    expect(weak.body.error.fields).toEqual({ newPassword: 'E-TK02-01' });

    const empty = await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ oldPassword: '', newPassword: 'moi12345' });
    expect(empty.status).toBe(400);
    expect(empty.body.error.fields).toEqual({ oldPassword: 'E-GEN-02' });
    expect(empty.body.error.message).toBe('Vui lòng nhập mật khẩu cũ.');
    expect(await loginStatus(userA.password)).toBe(200);
  });

  it('chỉ đổi được mật khẩu của chính mình: trường userId trong body bị bỏ qua (AP-03, C-08)', async () => {
    const other = await supertest(t.server)
      .post('/api/auth/register')
      .send({ username: 'binh.tran', password: 'matkhau456', displayName: 'Bình' });
    await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ userId: other.body.user.id, oldPassword: userA.password, newPassword: 'moi12345' })
      .expect(204);
    const otherLogin = await supertest(t.server)
      .post('/api/auth/login')
      .send({ username: 'binh.tran', password: 'matkhau456' });
    expect(otherLogin.status).toBe(200);
  });
});

describe('A4 GET /api/me, A5 PUT /api/me (TK-05)', () => {
  it('A4: trả hồ sơ và hạn phiên, không có mật khẩu băm', async () => {
    const res = await supertest(t.server).get('/api/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: expect.any(Number), username: 'an.nguyen', displayName: 'An Nguyễn' });
    expect(typeof res.body.session.expiresAt).toBe('string');
    expect(JSON.stringify(res.body)).not.toMatch(/argon2|password/i);
  });

  it('T-ME-03: đổi tên "Nguyễn Văn An" → 200, display_name_search = "nguyễn văn an"; rỗng hoặc 51 ký tự → 400', async () => {
    const ok = await supertest(t.server)
      .put('/api/me')
      .set('Cookie', cookie)
      .send({ displayName: '  Nguyễn Văn An ' }); // dấu tổ hợp + khoảng trắng hai đầu
    expect(ok.status).toBe(200);
    expect(ok.body.user.displayName).toBe('Nguyễn Văn An');
    const [row] = await t.query('SELECT display_name, display_name_search FROM users');
    expect(row).toEqual({ display_name: 'Nguyễn Văn An', display_name_search: 'nguyễn văn an' });

    for (const displayName of ['   ', 'ă'.repeat(51)]) {
      const bad = await supertest(t.server).put('/api/me').set('Cookie', cookie).send({ displayName });
      expect(bad.status).toBe(400);
      expect(bad.body.error.fields).toEqual({ displayName: 'E-TK01-03' });
    }
    const after = await supertest(t.server).get('/api/me').set('Cookie', cookie);
    expect(after.body.user.displayName).toBe('Nguyễn Văn An');
  });

  it('không sửa được tên đăng nhập qua A5 (SRS TK-05)', async () => {
    const res = await supertest(t.server)
      .put('/api/me')
      .set('Cookie', cookie)
      .send({ displayName: 'An', username: 'hacker' });
    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('an.nguyen');
  });
});
