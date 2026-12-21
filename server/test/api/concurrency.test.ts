/**
 * T-PG-03 (LLD 3.12; 3.10.2 D-04, D-05): ghi đồng thời. Quan trọng nhất trên PostgreSQL – nơi có nhiều
 * giao dịch ghi cùng lúc; trên SQLite chạy lại để bảo đảm hai CSDL cho cùng kết quả.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SendAck } from '@chat/shared';
import { createGroup, openDirect, userA, userB, userC, userD } from '../helpers/factories';
import { http, people, sendText, socketPool, type Person } from '../helpers/people';
import { startTestServer, TEST_DB_KIND, type TestServer } from '../helpers/testServer';

let t: TestServer;
let pool: ReturnType<typeof socketPool>;
let a: Person, b: Person, c: Person, d: Person;

beforeEach(async () => {
  t = await startTestServer();
  pool = socketPool(t);
  [a, b, c, d] = await people(t, [userA, userB, userC, userD] as const);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

describe(`T-PG-03: ghi đồng thời (${TEST_DB_KIND})`, () => {
  it('(a) A mở B và B mở A cùng lúc nhiều lần → chỉ có 1 hội thoại 1-1', async () => {
    const ids = await Promise.all([
      ...Array.from({ length: 4 }, () => openDirect(t, a.cookie, b.id)),
      ...Array.from({ length: 4 }, () => openDirect(t, b.cookie, a.id)),
    ]);
    expect(new Set(ids).size).toBe(1);
    expect(await t.query("SELECT id FROM conversations WHERE type = 'direct'")).toHaveLength(1);
  });

  it('(b) trưởng nhóm xóa D trong lúc D đang gửi tin → không có tin nào của D được lưu SAU tin hệ thống "đã xóa"', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm đồng thời', [b.id, c.id]);
    await http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }).expect(201);
    const sd = await pool.connect(d);

    const sends: Promise<SendAck>[] = Array.from({ length: 15 }, (_, i) => sendText(sd, g, `tin ${i}`));
    const removal = http(t, a).del(`/api/conversations/${g}/members/${d.id}`);
    const [acks, res] = await Promise.all([Promise.all(sends), removal]);
    expect(res.status).toBe(204);

    const [sys] = await t.query<{ id: number }>(
      "SELECT id FROM messages WHERE conversation_id = ? AND system_event = 'member_removed'",
      [g],
    );
    const fromD = await t.query<{ id: number }>('SELECT id FROM messages WHERE conversation_id = ? AND sender_id = ?', [g, d.id]);
    for (const m of fromD) expect(Number(m.id)).toBeLessThan(Number(sys!.id));
    // Mỗi tin hoặc đã lưu (ok), hoặc bị từ chối như người ngoài – không có kết quả nào khác
    for (const ack of acks) {
      if (!ack.ok) expect(ack.error.code).toBe('CONVERSATION_NOT_FOUND');
    }
    expect(acks.filter((x) => x.ok)).toHaveLength(fromD.length);
  });

  it('(c) hai yêu cầu thêm cùng một người vào nhóm cùng lúc → đúng 1 lần thành công, 1 tin hệ thống', async () => {
    const g = await createGroup(t, a.cookie, 'Nhóm thêm đồng thời', [b.id, c.id]);
    const [r1, r2] = await Promise.all([
      http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }),
      http(t, a).post(`/api/conversations/${g}/members`, { userId: d.id }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    expect(
      await t.query("SELECT id FROM messages WHERE conversation_id = ? AND system_event = 'member_added'", [g]),
    ).toHaveLength(1);
  });
});
