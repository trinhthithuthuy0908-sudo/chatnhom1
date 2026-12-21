/**
 * NFR-07 cho phần tài khoản: dữ liệu nằm trong CSDL lưu bền (tệp SQLite, hoặc schema PostgreSQL khi có
 * TEST_DATABASE_URL), còn nguyên sau khi tắt và mở lại máy chủ.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { registerAndLogin, userA } from '../helpers/factories';
import { newTestStore, startTestServer } from '../helpers/testServer';

const dir = mkdtempSync(join(tmpdir(), 'chat-db-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('Lưu bền khi khởi động lại', () => {
  it('tài khoản, tên hiển thị đã sửa và phiên còn hạn vẫn còn sau khi mở lại tệp CSDL', async () => {
    const store = newTestStore(dir);
    const t1 = await startTestServer({ store, keepStore: true });
    const { cookie } = await registerAndLogin(t1, userA);
    await supertest(t1.server).put('/api/me').set('Cookie', cookie).send({ displayName: 'Nguyễn Văn An' }).expect(200);
    await t1.close();

    const t2 = await startTestServer({ store });
    try {
      const me = await supertest(t2.server).get('/api/me').set('Cookie', cookie);
      expect(me.status).toBe(200);
      expect(me.body.user.displayName).toBe('Nguyễn Văn An');
      expect((await supertest(t2.server).post('/api/auth/login').send(userA)).status).toBe(200);
    } finally {
      await t2.close();
    }
  });
});
