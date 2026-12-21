/**
 * AD-04 – Tin nhắn và tự xóa, phần máy chủ (LLD 3.14.9.3, 3.14.9.8; 11-test-cases mục 3.9):
 * T-AD-26 (nội dung, biên 2.000), T-AD-27 (phân trang 50, người mới thấy tin còn hạn), T-AD-28 (thời hạn tin,
 * ANON_MESSAGE_TTL_SECONDS bị bỏ qua ở production), T-AD-29 (tin hết hạn không bao giờ được trả về),
 * T-AD-30 (lớp (a) – xóa vật lý khi có thao tác), T-AD-31 (lớp (b) – purgeExpired(), không có hẹn giờ trong test),
 * T-AD-32 (chống gửi trùng qua REST), T-AD-33 (10 tin/phút/người/nhóm, đếm trên CSDL), tin hệ thống "đã tham gia".
 * Mọi test dùng đồng hồ giả của máy chủ (t.setNow – ctx.clock).
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ANON_MESSAGE_TTL_SECONDS_DEFAULT,
  ANON_PURGE_INTERVAL_MS,
  aliasLabel,
  type AnonMessageDTO,
  type AnonMessagesExpiredPayload,
} from '@chat/shared';
import { parseConfig } from '../../src/config';
import { createLogger } from '../../src/logging';
import { purgeExpired, startAnonPurgeTimer } from '../../src/modules/anon/purge';
import { createChatServer } from '../../src/server';
import { openSqlite } from '../../src/storage/db';
import { runMigrations } from '../../src/storage/migrate';
import { registerAndLogin, userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { collect, sleep } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  addToGroup,
  anonMessageIds,
  createAnonGroup,
  expectNoIdentity,
  identityStrings,
  postAnon,
} from '../helpers/anon';

const T0 = new Date('2026-11-15T10:00:00.000Z');
const at = (ms: number) => new Date(T0.getTime() + ms);
const TTL_MS = ANON_MESSAGE_TTL_SECONDS_DEFAULT * 1000;

let t: TestServer;
let a: Person, b: Person, c: Person;
let now: Date;
const setClock = (d: Date) => {
  now = d;
};

beforeEach(async () => {
  t = await startTestServer();
  now = T0;
  t.setNow(() => now);
  [a, b, c] = await people(t, [userA, userB, userC]);
});
afterEach(async () => {
  await t.close();
});

async function groupAB(name = 'Hội trà chiều') {
  const g = await createAnonGroup(t, a, name);
  const bJoined = await addToGroup(t, a, g.groupId, b);
  return { gid: g.groupId, aAlias: g.myAlias, bAlias: bJoined.myAlias };
}

const textItems = (items: AnonMessageDTO[]) => items.filter((m) => m.type === 'text');

describe('T-AD-26 / R-AD-16: nội dung tin', () => {
  it('tiếng Việt, emoji, xuống dòng được lưu nguyên (bỏ khoảng trắng hai đầu); rỗng → 400 MESSAGE_EMPTY', async () => {
    const { gid } = await groupAB();
    const r = await postAnon(t, b, gid, '  Chào cả nhà 🍀\nĐi ăn trưa không?  ');
    expect(r.status).toBe(201);
    expect(r.body.message.content).toBe('Chào cả nhà 🍀\nĐi ăn trưa không?');
    for (const empty of ['', '   ', '\n\t ']) {
      const e = await postAnon(t, b, gid, empty);
      expect(e.status, JSON.stringify(empty)).toBe(400);
      expect(e.body.error.code).toBe('MESSAGE_EMPTY');
    }
    const nul = await postAnon(t, b, gid, 'a\u0000b');
    expect(nul.status).toBe(400);
    expect(nul.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('2.000 ký tự (đếm theo code point) gửi được; 2.001 → 400 ANON_MESSAGE_TOO_LONG (E-AD04-02), không lưu', async () => {
    const { gid } = await groupAB();
    const before = await anonMessageIds(t, gid);
    const ok = await postAnon(t, b, gid, '🍉'.repeat(2000)); // 2.000 code point = 4.000 đơn vị UTF-16
    expect(ok.status).toBe(201);
    const tooLong = await postAnon(t, b, gid, 'a'.repeat(2001));
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error).toMatchObject({ code: 'ANON_MESSAGE_TOO_LONG', messageKey: 'E-AD04-02' });
    expect(await anonMessageIds(t, gid)).toEqual([...before, ok.body.message.id]);
  });

  it('thân sai kiểu (thiếu clientMsgId, content không phải chuỗi) → 400 VALIDATION_ERROR', async () => {
    const { gid } = await groupAB();
    expect((await http(t, b).post(`/api/anon-groups/${gid}/messages`, { content: 'x' })).body.error.code).toBe(
      'VALIDATION_ERROR',
    );
    expect((await postAnon(t, b, gid, 42)).body.error.code).toBe('VALIDATION_ERROR');
    expect((await postAnon(t, b, gid, 'x', 'có dấu cách')).body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('B6 – khuôn tin trả về (R-AD-14, R-AD-17)', () => {
  it('201 { message, duplicate: false }: biệt danh lúc gửi, mine = true, KHÔNG có mã người gửi; hạn = lúc ghi + 900 giây', async () => {
    const { gid, bAlias } = await groupAB();
    const r = await postAnon(t, b, gid, 'Xin chào');
    expect(r.status).toBe(201);
    expect(r.body.duplicate).toBe(false);
    expect(r.body.message).toEqual({
      id: expect.any(Number),
      groupId: gid,
      type: 'text',
      content: 'Xin chào',
      alias: bAlias,
      mine: true,
      createdAt: T0.toISOString(),
      expiresAt: at(TTL_MS).toISOString(),
    });
    expectNoIdentity(r.body, identityStrings([userA, userB, userC]));
  });
});

describe('Tin hệ thống "{biệt danh} đã tham gia nhóm" (R-AD-27, AC-FRSAD02-1, AC-FRSAD01-4)', () => {
  it('tạo nhóm: KHÔNG có tin hệ thống (OQ-91); đồng ý lời mời: có đúng 1 tin chỉ chứa biệt danh của người mới', async () => {
    const g = await createAnonGroup(t, a);
    expect((await http(t, a).get(`/api/anon-groups/${g.groupId}/messages`)).body.items).toEqual([]);

    const joined = await addToGroup(t, a, g.groupId, b);
    const page = (await http(t, a).get(`/api/anon-groups/${g.groupId}/messages`)).body;
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({
      type: 'system',
      content: `${aliasLabel(joined.myAlias)} đã tham gia nhóm`,
      alias: null,
      mine: false,
      expiresAt: at(TTL_MS).toISOString(), // tin hệ thống cũng hết hạn (R-AD-27)
    });
    expectNoIdentity(page, identityStrings([userA, userB]), { label: 'B5 sau khi B vào nhóm' });
    expect(page.items[0].content).not.toContain(String(b.id));
  });
});

describe('T-AD-27 / R-AD-16a, R-AD-05a: phân trang 50 tin; người mới thấy tin còn hạn', () => {
  it('60 tin: trang đầu 50 tin mới nhất tăng dần, hasMore; trang sau 10 tin; after chỉ trả tin mới hơn; C vừa vào thấy đủ', async () => {
    const { gid } = await groupAB();
    // Mỗi tin cách nhau 7 giây để không chạm giới hạn 10 tin/phút; tất cả vẫn còn hạn
    for (let i = 0; i < 60; i++) {
      setClock(at(i * 7000));
      expect((await postAnon(t, b, gid, `tin ${i}`)).status).toBe(201);
    }
    const first = (await http(t, a).get(`/api/anon-groups/${gid}/messages`)).body;
    expect(first.items).toHaveLength(50);
    expect(first.hasMore).toBe(true);
    expect(first.items.at(-1).content).toBe('tin 59');
    const ids = first.items.map((m: AnonMessageDTO) => m.id);
    expect(ids).toEqual([...ids].sort((x, y) => x - y));
    expect(first.nextBefore).toBe(ids[0]);
    expect(first.serverNow).toBe(now.toISOString());

    const second = (await http(t, a).get(`/api/anon-groups/${gid}/messages?before=${first.nextBefore}`)).body;
    expect(second.items).toHaveLength(11); // 10 tin văn bản + tin hệ thống "B đã tham gia"
    expect(second.hasMore).toBe(false);
    expect(second.nextBefore).toBeNull();

    const after = (await http(t, a).get(`/api/anon-groups/${gid}/messages?after=${ids[47]}`)).body;
    expect(after.items.map((m: AnonMessageDTO) => m.content)).toEqual(['tin 58', 'tin 59']);

    await addToGroup(t, a, gid, c); // R-AD-05a
    const cFirst = (await http(t, c).get(`/api/anon-groups/${gid}/messages`)).body;
    const cSecond = (await http(t, c).get(`/api/anon-groups/${gid}/messages?before=${cFirst.nextBefore}`)).body;
    expect(textItems([...cSecond.items, ...cFirst.items])).toHaveLength(60);
    expect(cFirst.items.every((m: AnonMessageDTO) => m.mine === false)).toBe(true);
  });

  it('query sai (cả before lẫn after, before không phải số) → 400 VALIDATION_ERROR', async () => {
    const { gid } = await groupAB();
    for (const q of ['before=1&after=2', 'before=abc', 'after=0']) {
      const r = await http(t, a).get(`/api/anon-groups/${gid}/messages?${q}`);
      expect(r.status, q).toBe(400);
      expect(r.body.error.code).toBe('VALIDATION_ERROR');
    }
  });
});

describe('T-AD-29, T-AD-30 / R-AD-18, R-AD-19a: tin hết hạn không bao giờ được trả về; xóa vật lý khi có thao tác', () => {
  it('đồng hồ vượt hạn → B5 (không tham số, after) không trả tin; tin đã bị xóa khỏi CSDL', async () => {
    const { gid } = await groupAB();
    const sent = (await postAnon(t, b, gid, 'Tin sẽ tự xóa')).body.message as AnonMessageDTO;
    setClock(at(TTL_MS - 1));
    expect(textItems((await http(t, a).get(`/api/anon-groups/${gid}/messages`)).body.items)).toHaveLength(1);

    setClock(at(TTL_MS)); // đúng thời điểm hết hạn: không còn hiệu lực
    expect((await http(t, a).get(`/api/anon-groups/${gid}/messages`)).body.items).toEqual([]);
    expect((await http(t, a).get(`/api/anon-groups/${gid}/messages?after=1`)).body.items).toEqual([]);
    expect(await anonMessageIds(t, gid)).not.toContain(sent.id);
  });

  it('bộ lọc đọc tự đứng được: kể cả khi tin chưa bị xóa vật lý, truy vấn đọc (QA2) vẫn không trả tin hết hạn', async () => {
    const { gid } = await groupAB();
    const sent = (await postAnon(t, b, gid, 'x')).body.message as AnonMessageDTO;
    const page = await t.ctx.repos.anon.pageMessages(gid, at(TTL_MS + 1).toISOString(), { limit: 50 });
    expect(page.rows).toEqual([]);
    expect(await anonMessageIds(t, gid)).toContain(sent.id); // vẫn còn trong CSDL vì chưa có thao tác nào
  });

  it('lớp (a): sau khi hết hạn, MỖI API có mã nhóm (B3, B9, B10, B6, B5) đều xóa vật lý tin hết hạn của nhóm đó – và chỉ nhóm đó', async () => {
    const { gid } = await groupAB();
    const other = await createAnonGroup(t, a, 'Nhóm khác');
    const calls: [string, () => Promise<unknown>][] = [
      ['B3', () => http(t, b).get(`/api/anon-groups/${gid}`)],
      ['B9', () => http(t, b).post(`/api/anon-groups/${gid}/invites`, { userId: c.id })],
      ['B10', () => http(t, a).get(`/api/anon-groups/${gid}/invites`)],
      ['B6', () => postAnon(t, a, gid, 'tin mới')],
      ['B5', () => http(t, b).get(`/api/anon-groups/${gid}/messages`)],
    ];
    let clock = 0;
    for (const [api, call] of calls) {
      setClock(at(clock));
      const mine = (await postAnon(t, b, gid, `trước ${api}`)).body.message.id as number;
      const keep = (await postAnon(t, a, other.groupId, `nhóm khác ${api}`)).body.message.id as number;
      clock += TTL_MS + 1000;
      setClock(at(clock));
      expect(await anonMessageIds(t, gid), `${api}: chưa thao tác thì còn trong CSDL`).toContain(mine);
      await call();
      expect(await anonMessageIds(t, gid), `${api}: đã xóa vật lý`).not.toContain(mine);
      expect(await anonMessageIds(t, other.groupId), `${api}: nhóm khác không bị đụng tới`).toContain(keep);
      await http(t, a).get(`/api/anon-groups/${other.groupId}`); // dọn nhóm khác cho vòng sau
    }
  });

  it('lớp (a) cũng chạy khi đồng ý lời mời (B18): tin hết hạn của nhóm bị xóa trước khi người mới vào', async () => {
    const { gid } = await groupAB();
    const old = (await postAnon(t, b, gid, 'cũ')).body.message.id as number;
    const inviteId = (await http(t, a).post(`/api/anon-groups/${gid}/invites`, { userId: c.id })).body.invite.id;
    setClock(at(TTL_MS + 1000));
    expect((await http(t, c).post(`/api/anon-invites/${inviteId}/accept`)).status).toBe(200);
    expect(await anonMessageIds(t, gid)).not.toContain(old);
  });
});

describe('T-AD-31 / R-AD-19b: lớp (b) – purgeExpired() và bộ hẹn giờ', () => {
  it('xóa hết tin hết hạn của mọi nhóm; thành viên từng nhóm nhận anon:messages_expired đúng messageIds; người ngoài không nhận', async () => {
    const [d, e] = await people(t, [userD, userE]);
    const g1 = await groupAB('Nhóm 1');
    const g2 = await createAnonGroup(t, c, 'Nhóm 2');
    await addToGroup(t, c, g2.groupId, d);

    const pool = socketPool(t);
    try {
      const got = new Map<Person, AnonMessagesExpiredPayload[]>();
      for (const p of [a, b, c, d, e]) got.set(p, collect<AnonMessagesExpiredPayload>(await pool.connect(p), 'anon:messages_expired'));

      const m1 = (await postAnon(t, b, g1.gid, 'g1')).body.message.id as number;
      const m2 = (await postAnon(t, d, g2.groupId, 'g2')).body.message.id as number;
      const sys1 = (await anonMessageIds(t, g1.gid)).filter((id) => id !== m1);
      const sys2 = (await anonMessageIds(t, g2.groupId)).filter((id) => id !== m2);
      setClock(at(TTL_MS - 1));
      expect(await purgeExpired(t.ctx)).toBe(0); // chưa tới hạn: không xóa gì

      setClock(at(TTL_MS));
      expect(await purgeExpired(t.ctx)).toBe(sys1.length + sys2.length + 2);
      expect(await anonMessageIds(t, g1.gid)).toEqual([]);
      expect(await anonMessageIds(t, g2.groupId)).toEqual([]);
      await sleep(150);
      const want1 = [{ groupId: g1.gid, messageIds: [...sys1, m1].sort((x, y) => x - y) }];
      const want2 = [{ groupId: g2.groupId, messageIds: [...sys2, m2].sort((x, y) => x - y) }];
      expect(got.get(a)).toEqual(want1);
      expect(got.get(b)).toEqual(want1);
      expect(got.get(c)).toEqual(want2);
      expect(got.get(d)).toEqual(want2);
      expect(got.get(e)).toEqual([]);
      // Không còn gì để xóa
      expect(await purgeExpired(t.ctx)).toBe(0);
      // Nhật ký chỉ có số lượng (R-AD-15)
      const purgeLog = t.logs.filter((l) => l.includes('anon_purge'));
      expect(purgeLog.join('\n')).not.toMatch(/Nhóm 1|g1|groupId/);
    } finally {
      pool.closeAll();
    }
  });

  it('startAnonPurgeTimer: mỗi 30 giây gọi purgeExpired; hàm dừng hủy bộ hẹn giờ', async () => {
    const { gid } = await groupAB();
    await postAnon(t, b, gid, 'x');
    setClock(at(TTL_MS + 1));
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      const stop = startAnonPurgeTimer(t.ctx);
      expect(await anonMessageIds(t, gid)).not.toEqual([]);
      vi.advanceTimersByTime(ANON_PURGE_INTERVAL_MS);
      await vi.waitFor(async () => expect(await anonMessageIds(t, gid)).toEqual([]));
      stop();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('máy chủ dựng bằng createChatServer (test, Vercel) KHÔNG bật bộ hẹn giờ dọn tin', async () => {
    const spy = vi.spyOn(globalThis, 'setInterval');
    try {
      const other = await startTestServer();
      await other.close();
      expect(spy.mock.calls.filter(([, ms]) => ms === ANON_PURGE_INTERVAL_MS)).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });
});

describe('T-AD-32 / R-AD-21: chống gửi trùng qua REST', () => {
  it('cùng clientMsgId gửi 2 lần → lần 2: 200, duplicate: true, cùng id; CSDL có 1 dòng; không phát lại', async () => {
    const { gid } = await groupAB();
    const pool = socketPool(t);
    try {
      const aNew = collect(await pool.connect(a), 'anon:message_new');
      const first = await postAnon(t, b, gid, 'Một lần thôi', 'ma-chong-trung-1');
      const again = await postAnon(t, b, gid, 'Một lần thôi', 'ma-chong-trung-1');
      expect(first.status).toBe(201);
      expect(again.status).toBe(200);
      expect(again.body).toEqual({ message: first.body.message, duplicate: true });
      const rows = await t.query('SELECT id FROM anon_messages WHERE group_id = ? AND client_msg_id = ?', [
        gid,
        'ma-chong-trung-1',
      ]);
      expect(rows).toHaveLength(1);
      await sleep(150);
      expect(aNew).toHaveLength(1);
      // Cùng mã nhưng người gửi khác → là tin khác
      expect((await postAnon(t, a, gid, 'Một lần thôi', 'ma-chong-trung-1')).status).toBe(201);
    } finally {
      pool.closeAll();
    }
  });

  it('tin cũ cùng mã đã hết hạn và bị xóa → gửi lại là tin MỚI (LLD 3.14.9.3)', async () => {
    const { gid } = await groupAB();
    const first = await postAnon(t, b, gid, 'x', 'ma-1');
    setClock(at(TTL_MS + 1));
    const again = await postAnon(t, b, gid, 'x', 'ma-1');
    expect(again.status).toBe(201);
    expect(again.body.message.id).not.toBe(first.body.message.id);
  });
});

describe('T-AD-33 / R-AD-21: giới hạn 10 tin mỗi phút, mỗi người, mỗi nhóm', () => {
  it('tin thứ 11 trong 60 giây → 429 ANON_RATE_LIMITED (E-AD04-01), không lưu; nhóm khác vẫn gửi được; sau 60 giây gửi lại được', async () => {
    const { gid } = await groupAB();
    const h = await createAnonGroup(t, b, 'Nhóm H');
    for (let i = 0; i < 10; i++) {
      setClock(at(i * 1000));
      expect((await postAnon(t, b, gid, `tin ${i}`)).status, `tin ${i + 1}`).toBe(201);
    }
    const before = await anonMessageIds(t, gid);
    setClock(at(59_000));
    const eleventh = await postAnon(t, b, gid, 'tin 11');
    expect(eleventh.status).toBe(429);
    expect(eleventh.body.error).toMatchObject({ code: 'ANON_RATE_LIMITED', messageKey: 'E-AD04-01' });
    expect(await anonMessageIds(t, gid)).toEqual(before);
    // Người khác trong cùng nhóm không bị ảnh hưởng; B ở nhóm khác vẫn gửi được
    expect((await postAnon(t, a, gid, 'của A')).status).toBe(201);
    expect((await postAnon(t, b, h.groupId, 'ở nhóm H')).status).toBe(201);
    // Tin đầu tiên gửi lúc T0: tới T0 + 60 giây thì đã ra khỏi cửa sổ
    setClock(at(60_000));
    expect((await postAnon(t, b, gid, 'sau 1 phút')).status).toBe(201);
  });

  it('việc đếm dựa trên dữ liệu đã lưu, không đếm trong bộ nhớ: 10 tin chèn thẳng vào CSDL → tin gửi qua API bị chặn', async () => {
    const g = await createAnonGroup(t, c, 'Nhóm C');
    const alias = (await t.query<{ alias_code: string }>('SELECT alias_code FROM anon_members WHERE group_id = ?', [g.groupId]))[0]!
      .alias_code;
    for (let i = 0; i < 10; i++) {
      await t.query(
        `INSERT INTO anon_messages (group_id, sender_id, sender_alias_code, type, content, client_msg_id, created_at, expires_at)
         VALUES (?, ?, ?, 'text', 'x', ?, ?, ?)`,
        [g.groupId, c.id, alias, `seed-${i}`, T0.toISOString(), at(TTL_MS).toISOString()],
      );
    }
    expect((await postAnon(t, c, g.groupId, 'tin đầu')).status).toBe(429);
  });
});

describe('T-AD-28 / R-AD-17: ANON_MESSAGE_TTL_SECONDS chỉ có hiệu lực khi NODE_ENV ≠ production', () => {
  async function ttlSeconds(nodeEnv: 'development' | 'production'): Promise<{ ttl: number; logs: string[] }> {
    const dir = mkdtempSync(join(tmpdir(), 'anon-ttl-'));
    const logs: string[] = [];
    const config = parseConfig({
      NODE_ENV: nodeEnv,
      PORT: '3000',
      DATABASE_URL: `file:${join(dir, 'chat.db')}`,
      SESSION_TTL_HOURS: '8',
      COOKIE_SECURE: 'false',
      ALLOWED_ORIGIN: 'http://localhost:3000',
      LOG_LEVEL: 'debug',
      ANON_MESSAGE_TTL_SECONDS: '60',
    });
    const opened = openSqlite(join(dir, 'chat.db'));
    await runMigrations(opened);
    const s = await createChatServer(config, { log: createLogger('debug', (l) => logs.push(l)), opened, clock: () => T0 });
    try {
      const fake = { server: s.httpServer } as unknown as TestServer;
      const { cookie } = await registerAndLogin(fake, userA);
      const p: Person = { id: 0, cookie, name: userA.displayName };
      const g = (await http(fake, p).post('/api/anon-groups', { name: 'Demo' })).body.groupId as number;
      const m = (await postAnon(fake, p, g, 'x')).body.message as AnonMessageDTO;
      return { ttl: (Date.parse(m.expiresAt) - Date.parse(m.createdAt)) / 1000, logs };
    } finally {
      await s.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }

  it('development + 60 → tin hết hạn sau 60 giây; production + 60 → bỏ qua, vẫn 900 giây và có nhật ký anon_ttl_override_ignored', async () => {
    const dev = await ttlSeconds('development');
    expect(dev.ttl).toBe(60);
    expect(dev.logs.join('\n')).not.toContain('anon_ttl_override_ignored');
    const prod = await ttlSeconds('production');
    expect(prod.ttl).toBe(900);
    const line = prod.logs.find((l) => l.includes('anon_ttl_override_ignored'));
    expect(line).toBeDefined();
    expect(line).not.toContain('60'); // không ghi giá trị đã khai báo (LLD 3.14.2)
  });
});

describe('GR-AD-01: người ngoài gửi hoặc đọc tin → 404 giống hệt nhóm không tồn tại', () => {
  it('người ngoài, người chưa đồng ý, nhóm không tồn tại: B5, B6 → cùng thân 404; không có tin nào được lưu', async () => {
    const { gid } = await groupAB();
    const [e] = await people(t, [userE]);
    const pending = (await http(t, a).post(`/api/anon-groups/${gid}/invites`, { userId: c.id })).status;
    expect(pending).toBe(201);
    const reference = (await http(t, e).get('/api/anon-groups/999999')).body;
    const before = await anonMessageIds(t, gid);
    for (const [who, p, g] of [
      ['E', e, gid],
      ['C chưa đồng ý', c, gid],
      ['nhóm không tồn tại', a, 999999],
      ['mã sai dạng', a, 'abc'],
    ] as const) {
      const read = await http(t, p).get(`/api/anon-groups/${g}/messages`);
      expect(read.status, `${who} B5`).toBe(404);
      expect(read.body).toEqual(reference);
      // Nội dung sai hoặc quá dài vẫn nhận 404 trước (thứ tự kiểm tra LLD 3.14.6)
      for (const content of ['Tin lén', '', 'a'.repeat(2001)]) {
        const send = await postAnon(t, p, g, content);
        expect(send.status, `${who} B6 ${content.length}`).toBe(404);
        expect(send.body).toEqual(reference);
      }
    }
    expect(await anonMessageIds(t, gid)).toEqual(before);
  });

  it('người ngoài gửi quá 10 tin vẫn chỉ nhận 404, không bao giờ 429', async () => {
    const { gid } = await groupAB();
    const [e] = await people(t, [userE]);
    for (let i = 0; i < 12; i++) expect((await postAnon(t, e, gid, `x${i}`)).status).toBe(404);
  });
});

describe('Biệt danh lúc gửi được giữ trên tin (R-AD-26)', () => {
  it('B rời nhóm (xóa dòng thành viên): tin cũ của B vẫn hiện biệt danh cũ cho A', async () => {
    const { gid, bAlias } = await groupAB();
    await postAnon(t, b, gid, 'trước khi rời');
    await t.query('DELETE FROM anon_members WHERE group_id = ? AND user_id = ?', [gid, b.id]);
    const page = (await http(t, a).get(`/api/anon-groups/${gid}/messages`)).body;
    expect(textItems(page.items)[0]).toMatchObject({ alias: bAlias, mine: false });
    expect((await http(t, b).get(`/api/anon-groups/${gid}/messages`)).status).toBe(404);
  });
});
