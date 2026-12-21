/**
 * TK-01, TK-02, TK-03 qua REST – ma trận LLD 3.12: T-AUTH-01 đến T-AUTH-08.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { hashToken } from '../../src/modules/auth/sessionToken';
import { countRows, login, register, registerAndLogin, sidCookie, userA } from '../helpers/factories';
import { startTestServer, type TestServer } from '../helpers/testServer';

let t: TestServer;
beforeEach(async () => {
  t = await startTestServer();
});
afterEach(async () => {
  await t.close();
});

describe('A1 POST /api/auth/register (TK-01, TK-02)', () => {
  it('T-AUTH-01: đăng ký hợp lệ → 201, mật khẩu lưu dạng $argon2id$, không đặt cookie phiên', async () => {
    const res = await supertest(t.server).post('/api/auth/register').send(userA);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ user: { id: expect.any(Number), username: 'an.nguyen', displayName: 'An Nguyễn' } });
    expect(res.headers['set-cookie']).toBeUndefined();
    const [row] = await t.query<{ password_hash: string; display_name_search: string }>(
      'SELECT password_hash, display_name_search FROM users',
    );
    if (!row) throw new Error('chưa có tài khoản');
    expect(row.password_hash.startsWith('$argon2id$')).toBe(true);
    expect(row.password_hash).not.toContain(userA.password);
    expect(row.display_name_search).toBe('an nguyễn');
    expect(await countRows(t, 'sessions')).toBe(0);
  });

  it('T-AUTH-02: "AN.NGUYEN" khi đã có "an.nguyen" → 409 USERNAME_TAKEN, số tài khoản không đổi', async () => {
    await register(t, userA);
    const res = await supertest(t.server)
      .post('/api/auth/register')
      .send({ ...userA, username: 'AN.NGUYEN' });
    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'USERNAME_TAKEN',
      messageKey: 'E-TK01-01',
      message: 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác.',
      fields: { username: 'E-TK01-01' },
    });
    expect(await countRows(t, 'users')).toBe(1);
  });

  it.each([
    [{ username: 'an nguyen' }, { username: 'E-TK01-02' }],
    [{ username: 'ab' }, { username: 'E-TK01-02' }],
    [{ password: 'abcdefgh' }, { password: 'E-TK02-01' }],
    [{ password: '12345678' }, { password: 'E-TK02-01' }],
    [{ password: 'abc1234' }, { password: 'E-TK02-01' }],
    [{ displayName: '' }, { displayName: 'E-TK01-03' }],
    [{ displayName: 'x'.repeat(51) }, { displayName: 'E-TK01-03' }],
  ])('T-AUTH-03: %j → 400 với fields %j', async (patch, fields) => {
    const res = await supertest(t.server)
      .post('/api/auth/register')
      .send({ ...userA, ...patch });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toEqual(fields);
    expect(await countRows(t, 'users')).toBe(0);
  });

  it('T-AUTH-04: hai yêu cầu đăng ký cùng tên gửi cùng lúc → đúng một 201, một 409', async () => {
    const [r1, r2] = await Promise.all([
      supertest(t.server).post('/api/auth/register').send(userA),
      supertest(t.server).post('/api/auth/register').send({ ...userA, displayName: 'Người khác' }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    expect(await countRows(t, 'users')).toBe(1);
  });

  it('không nhận trường lạ do trình duyệt tự gửi (LLD C-08)', async () => {
    const res = await supertest(t.server)
      .post('/api/auth/register')
      .send({ ...userA, id: 999, password_hash: 'x' });
    expect(res.status).toBe(201);
    expect(res.body.user.id).not.toBe(999);
  });
});

describe('A2 POST /api/auth/login (TK-03)', () => {
  beforeEach(async () => {
    await register(t, userA);
  });

  it('T-AUTH-05: đăng nhập đúng → 200; cookie HttpOnly, SameSite=Strict; CSDL chỉ lưu băm của chuỗi phiên', async () => {
    const res = await supertest(t.server)
      .post('/api/auth/login')
      .send({ username: 'AN.NGUYEN', password: userA.password });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ username: 'an.nguyen', displayName: 'An Nguyễn' });
    expect(Date.parse(res.body.session.expiresAt)).toBeGreaterThan(Date.now() + 7.9 * 3600 * 1000);

    const raw = (res.headers['set-cookie'] as unknown as string[])[0]!;
    expect(raw).toMatch(/^sid=[A-Za-z0-9_-]{43};/);
    expect(raw).toContain('HttpOnly');
    expect(raw).toContain('SameSite=Strict');
    expect(raw).toContain('Path=/');
    expect(raw).toContain('Max-Age=28800');
    expect(raw).not.toContain('Secure'); // COOKIE_SECURE=false ở môi trường test

    const token = sidCookie(res).slice('sid='.length);
    const rows = await t.query<{ token_hash: string }>('SELECT token_hash FROM sessions');
    expect(rows).toHaveLength(1);
    expect(rows[0]!.token_hash).not.toBe(token);
    expect(rows[0]!.token_hash).toBe(hashToken(token));
  });

  it('T-AUTH-06: sai mật khẩu và tài khoản không tồn tại → cùng 401 INVALID_CREDENTIALS; không tạo phiên', async () => {
    const wrong = await supertest(t.server)
      .post('/api/auth/login')
      .send({ username: userA.username, password: 'saimatkhau1' });
    const missing = await supertest(t.server)
      .post('/api/auth/login')
      .send({ username: 'khong.ton.tai', password: 'saimatkhau1' });
    expect(wrong.status).toBe(401);
    expect(missing.status).toBe(401);
    expect(wrong.body).toEqual(missing.body);
    expect(wrong.body.error).toMatchObject({
      code: 'INVALID_CREDENTIALS',
      message: 'Tên đăng nhập hoặc mật khẩu không đúng.',
    });
    expect(wrong.headers['set-cookie']).toBeUndefined();
    expect(await countRows(t, 'sessions')).toBe(0);
  });

  it('bỏ trống một ô → 400 với E-TK03-03 (AC-03.3)', async () => {
    const res = await supertest(t.server).post('/api/auth/login').send({ username: userA.username });
    expect(res.status).toBe(400);
    expect(res.body.error.messageKey).toBe('E-TK03-03');
  });

  it('mật khẩu tiếng Việt gõ bằng dấu tổ hợp (NFD) vẫn đăng nhập được nhờ chuẩn hóa NFC (NFR-08)', async () => {
    const pw = 'mậtkhẩu123';
    await register(t, { username: 'ha.le', password: pw, displayName: 'Hà Lê' });
    const res = await supertest(t.server)
      .post('/api/auth/login')
      .send({ username: 'ha.le', password: pw.normalize('NFD') });
    expect(res.status).toBe(200);
  });
});

describe('A3 POST /api/auth/logout và phiên hết hạn (TK-03, NFR-03)', () => {
  it('T-AUTH-07: đăng xuất → 204, xóa cookie; dùng lại cookie cũ thì mọi API cần phiên đều 401', async () => {
    const { cookie } = await registerAndLogin(t, userA);
    expect((await supertest(t.server).get('/api/me').set('Cookie', cookie)).status).toBe(200);

    const out = await supertest(t.server).post('/api/auth/logout').set('Cookie', cookie);
    expect(out.status).toBe(204);
    expect((out.headers['set-cookie'] as unknown as string[])[0]).toMatch(/^sid=;.*Max-Age=0/);
    const [revoked] = await t.query<{ revoked_at: string | null }>('SELECT revoked_at FROM sessions');
    if (!revoked) throw new Error('chưa có phiên');
    expect(revoked.revoked_at).not.toBeNull();

    // AC-TK03-3: từ chối 100% số lần thử với phiên cũ
    const attempts = [
      supertest(t.server).get('/api/me').set('Cookie', cookie),
      supertest(t.server).put('/api/me').set('Cookie', cookie).send({ displayName: 'Kẻ gian' }),
      supertest(t.server)
        .put('/api/me/password')
        .set('Cookie', cookie)
        .send({ oldPassword: userA.password, newPassword: 'kegian123' }),
      supertest(t.server).get('/api/users?q=an').set('Cookie', cookie),
      supertest(t.server).post('/api/auth/logout').set('Cookie', cookie),
    ];
    for (const res of await Promise.all(attempts)) {
      expect(res.status).toBe(401);
      expect(res.body.error).toMatchObject({ code: 'SESSION_INVALID', messageKey: 'E-TK03-02' });
    }
    // Tên và mật khẩu không bị đổi bởi các yêu cầu bị từ chối
    expect((await supertest(t.server).post('/api/auth/login').send(userA)).status).toBe(200);
  });

  it('không có cookie → 401 SESSION_INVALID (GR-01)', async () => {
    const res = await supertest(t.server).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('SESSION_INVALID');
  });

  it('T-AUTH-08: phiên quá 8 giờ → 401 (giả lập đồng hồ máy chủ)', async () => {
    const { cookie } = await registerAndLogin(t, userA);
    const start = Date.now();
    t.setNow(() => new Date(start + 8 * 3600 * 1000 - 60_000));
    expect((await supertest(t.server).get('/api/me').set('Cookie', cookie)).status).toBe(200);
    t.setNow(() => new Date(start + 8 * 3600 * 1000 + 1000));
    const res = await supertest(t.server).get('/api/me').set('Cookie', cookie);
    expect(res.status).toBe(401);
    expect(res.body.error.messageKey).toBe('E-TK03-02');
  });

  it('nhiều phiên cùng lúc: đăng xuất chỉ hủy phiên hiện tại (HLD 3.5 bước 5)', async () => {
    const { cookie: c1 } = await registerAndLogin(t, userA);
    const c2 = await login(t, userA.username, userA.password);
    await supertest(t.server).post('/api/auth/logout').set('Cookie', c1).expect(204);
    expect((await supertest(t.server).get('/api/me').set('Cookie', c1)).status).toBe(401);
    expect((await supertest(t.server).get('/api/me').set('Cookie', c2)).status).toBe(200);
  });
});

describe('AC-TK02-2, AC-TK02-3 – không lộ mật khẩu gốc hay chuỗi phiên', () => {
  it('CSDL và nhật ký máy chủ không chứa mật khẩu gốc hoặc chuỗi phiên', async () => {
    const { cookie } = await registerAndLogin(t, userA);
    await supertest(t.server)
      .put('/api/me/password')
      .set('Cookie', cookie)
      .send({ oldPassword: userA.password, newPassword: 'moimatkhau9' })
      .expect(204);
    await supertest(t.server).post('/api/auth/login').send({ username: userA.username, password: 'sai12345' });

    const token = cookie.slice('sid='.length);
    const dump = JSON.stringify([
      await t.query('SELECT * FROM users'),
      await t.query('SELECT * FROM sessions'),
    ]);
    const logs = t.logs.join('\n');
    for (const secret of [userA.password, 'moimatkhau9', 'sai12345', token]) {
      expect(dump).not.toContain(secret);
      expect(logs).not.toContain(secret);
    }
    expect(logs).toContain('login_succeeded');
  });
});

describe('A18 GET /api/health', () => {
  it('trả { status: "ok" } và không cần phiên', async () => {
    const res = await supertest(t.server).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
