/**
 * R-AD-14 / NFR-14 / T-AD-24 và R-AD-15 / NFR-16 / T-AD-25:
 * chạy trọn kịch bản tạo nhóm → mời → đồng ý → đề xuất → duyệt → từ chối → hủy → giải tán,
 * ghi lại MỌI phản hồi HTTP và MỌI sự kiện `anon:*` của cả 5 người, rồi quét đệ quy bằng expectNoIdentity().
 * Ngoại lệ duy nhất: `invitee.displayName` trong dữ liệu màn hình duyệt của trưởng nhóm (B9 trưởng nhóm, B10, B11 – R-AD-08).
 * Nhật ký máy chủ không chứa tên nhóm, biệt danh hay tên người dùng.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type supertest from 'supertest';
import { aliasLabel, type AnonAlias } from '@chat/shared';
import { userA, userB, userC, userD, userE } from '../helpers/factories';
import { http, people, socketPool, type Person } from '../helpers/people';
import { sleep } from '../helpers/socketClient';
import { startTestServer, type TestServer } from '../helpers/testServer';
import {
  OWNER_INVITE_ALLOW,
  expectNoIdentity,
  findIdentityLeaks,
  identityStrings,
  recordAnonEvents,
  type RecordedEvent,
} from '../helpers/anon';

const ALL = [userA, userB, userC, userD, userE] as const;
const FORBIDDEN = identityStrings(ALL);
const GROUP_NAME = 'Hội trà chiều';

let t: TestServer;
let a: Person, b: Person, c: Person, d: Person, e: Person;
let pool: ReturnType<typeof socketPool>;

beforeEach(async () => {
  t = await startTestServer();
  [a, b, c, d, e] = await people(t, ALL);
  pool = socketPool(t);
});
afterEach(async () => {
  pool.closeAll();
  await t.close();
});

describe('helper expectNoIdentity (tự kiểm tra)', () => {
  it('bắt được khóa danh tính, chuỗi chứa tên, ở mọi độ sâu; tôn trọng đường dẫn được phép', () => {
    expect(findIdentityLeaks({ a: [{ b: { userId: 1 } }] }, FORBIDDEN)).toEqual(['a.0.b.userId: khóa mang danh tính']);
    expect(findIdentityLeaks({ x: ['ok', 'chào Bình Trần'] }, FORBIDDEN)).toEqual(['x.1: chứa "Bình Trần"']);
    expect(findIdentityLeaks({ m: { role: 'owner' } }, FORBIDDEN)).toEqual(['m.role: khóa mang danh tính']);
    expect(findIdentityLeaks({ invite: { invitee: { displayName: 'Cường Lê' } } }, FORBIDDEN, OWNER_INVITE_ALLOW)).toEqual([]);
    expect(findIdentityLeaks({ items: [{ invitee: { displayName: 'Cường Lê' } }] }, FORBIDDEN)).not.toEqual([]);
    expect(findIdentityLeaks({ myRole: 'owner', groupId: 1, myAlias: { code: 'xoai' } }, FORBIDDEN)).toEqual([]);
  });
});

describe('T-AD-24: quét danh tính trên mọi phản hồi và sự kiện của AD-01, AD-02, AD-03, giải tán', () => {
  it('không có mã người dùng, tên đăng nhập, tên hiển thị của bất kỳ ai (trừ R-AD-08); nhật ký không lộ tên nhóm, biệt danh', async () => {
    const events = new Map<Person, RecordedEvent[]>();
    for (const p of [a, b, c, d, e]) events.set(p, recordAnonEvents(await pool.connect(p)));

    const responses: { label: string; res: supertest.Response; allow?: RegExp }[] = [];
    const call = async (label: string, req: supertest.Test, allow?: RegExp) => {
      const res = await req;
      expect(res.status, `${label}: ${res.text}`).toBeLessThan(400);
      responses.push({ label, res, allow });
      return res;
    };

    const created = await call('B1', http(t, a).post('/api/anon-groups', { name: GROUP_NAME }));
    const gid = created.body.groupId as number;
    const aliases: AnonAlias[] = [created.body.myAlias];
    const g = `/api/anon-groups/${gid}`;

    const invB = await call('B9 owner', http(t, a).post(`${g}/invites`, { userId: b.id }), OWNER_INVITE_ALLOW);
    await call('B17 B', http(t, b).get('/api/anon-invites'));
    aliases.push((await call('B18 B', http(t, b).post(`/api/anon-invites/${invB.body.invite.id}/accept`))).body.myAlias);

    await call('B9 member (C)', http(t, b).post(`${g}/invites`, { userId: c.id }));
    await call('B9 member (đã là thành viên)', http(t, b).post(`${g}/invites`, { userId: a.id }));
    const pending = await call('B10', http(t, a).get(`${g}/invites`), OWNER_INVITE_ALLOW);
    await call('B11', http(t, a).post(`${g}/invites/${pending.body.items[0].id}/approve`), OWNER_INVITE_ALLOW);
    await call('B17 C', http(t, c).get('/api/anon-invites'));
    aliases.push((await call('B18 C', http(t, c).post(`/api/anon-invites/${pending.body.items[0].id}/accept`))).body.myAlias);

    await call('B9 member (D)', http(t, c).post(`${g}/invites`, { userId: d.id }));
    const dReq = (await call('B10 (D)', http(t, a).get(`${g}/invites`), OWNER_INVITE_ALLOW)).body.items[0].id;
    await call('B12', http(t, a).post(`${g}/invites/${dReq}/reject`));
    const invE = await call('B9 owner (E)', http(t, a).post(`${g}/invites`, { userId: e.id }), OWNER_INVITE_ALLOW);
    await call('B13', http(t, a).del(`${g}/invites/${invE.body.invite.id}`));
    const invE2 = await call('B9 owner (E lần 2)', http(t, a).post(`${g}/invites`, { userId: e.id }), OWNER_INVITE_ALLOW);
    await call('B19', http(t, e).post(`/api/anon-invites/${invE2.body.invite.id}/decline`));

    for (const p of [a, b, c]) {
      await call(`B2 ${p.name}`, http(t, p).get('/api/anon-groups'));
      await call(`B3 ${p.name}`, http(t, p).get(g));
    }
    await call('B4', http(t, a).del(g));
    await sleep(200);

    for (const { label, res, allow } of responses) expectNoIdentity(res.body, FORBIDDEN, { allow, label });

    const seen = new Set<string>();
    for (const [p, list] of events) {
      for (const ev of list) {
        seen.add(ev.event);
        expectNoIdentity(ev.payload, FORBIDDEN, { label: `${p.name} ← ${ev.event}` });
      }
    }
    // AD-04: có thêm `anon:message_new` của tin hệ thống "{biệt danh} đã tham gia nhóm" (R-AD-27)
    expect([...seen].sort()).toEqual(['anon:group_dissolved', 'anon:invite_new', 'anon:member_changed', 'anon:message_new']);
    // D chỉ được đề xuất rồi bị từ chối: không nhận gì. E chỉ nhận lời mời của chính mình.
    expect(events.get(d)).toEqual([]);
    expect(events.get(e)!.map((x) => x.event)).toEqual(['anon:invite_new', 'anon:invite_new']);

    // T-AD-25 / R-AD-15: nhật ký không có tên nhóm, biệt danh, tên người dùng
    const logs = t.logs.join('\n');
    expect(logs).not.toContain(GROUP_NAME);
    for (const al of aliases) {
      expect(logs).not.toContain(aliasLabel(al));
      expect(logs).not.toContain(`"${al.code}"`);
      expect(logs).not.toContain(`"${al.name}"`);
    }
    for (const s of ALL.map((u) => u.displayName)) expect(logs).not.toContain(s);
  });
});

describe('T-AD-24, T-AD-25 (AD-05, AD-06): xóa tin, xóa toàn bộ, xóa thành viên, rời nhóm, chuyển quyền', () => {
  it('mọi phản hồi và sự kiện mới không có danh tính; anon:removed, anon:owner_granted chỉ tới đúng người; nhật ký không lộ tên nhóm, biệt danh', async () => {
    const events = new Map<Person, RecordedEvent[]>();
    for (const p of [a, b, c, d, e]) events.set(p, recordAnonEvents(await pool.connect(p)));

    const responses: { label: string; res: supertest.Response }[] = [];
    const call = async (label: string, req: supertest.Test) => {
      const res = await req;
      expect(res.status, `${label}: ${res.text}`).toBeLessThan(400);
      responses.push({ label, res });
      return res;
    };

    const created = await call('B1', http(t, a).post('/api/anon-groups', { name: GROUP_NAME }));
    const gid = created.body.groupId as number;
    const g = `/api/anon-groups/${gid}`;
    const aliases: AnonAlias[] = [created.body.myAlias];
    for (const p of [b, c, d]) {
      const inv = await http(t, a).post(`${g}/invites`, { userId: p.id });
      aliases.push((await call(`B18 ${p.name}`, http(t, p).post(`/api/anon-invites/${inv.body.invite.id}/accept`))).body.myAlias);
    }
    const [, bAlias, , dAlias] = aliases as [AnonAlias, AnonAlias, AnonAlias, AnonAlias];

    const sent = await call('B6', http(t, b).post(`${g}/messages`, { content: 'Tin bí mật của B', clientMsgId: 'm-1' }));
    await call('B7', http(t, a).del(`${g}/messages/${sent.body.message.id}`));
    await call('B6 (2)', http(t, c).post(`${g}/messages`, { content: 'Tin của C', clientMsgId: 'm-2' }));
    await call('B8', http(t, a).del(`${g}/messages`));
    await call('B14', http(t, a).del(`${g}/members/${dAlias.code}`));
    await call('B16', http(t, c).post(`${g}/leave`));
    await call('B15 leave=false', http(t, a).post(`${g}/transfer-owner`, { alias: bAlias.code, leave: false }));
    await call('B15 leave=true', http(t, b).post(`${g}/transfer-owner`, { alias: aliases[0]!.code, leave: true }));
    for (const p of [a]) {
      await call(`B3 ${p.name}`, http(t, p).get(g));
      await call(`B5 ${p.name}`, http(t, p).get(`${g}/messages`));
    }
    await sleep(200);

    for (const { label, res } of responses) expectNoIdentity(res.body, FORBIDDEN, { label });
    const seen = new Set<string>();
    for (const [p, list] of events) {
      for (const ev of list) {
        seen.add(ev.event);
        expectNoIdentity(ev.payload, FORBIDDEN, { label: `${p.name} ← ${ev.event}` });
      }
    }
    for (const ev of [
      'anon:message_deleted',
      'anon:messages_cleared',
      'anon:removed',
      'anon:owner_granted',
      'anon:member_changed',
    ]) {
      expect(seen.has(ev), ev).toBe(true);
    }
    const names = (p: Person, ev: string) => events.get(p)!.filter((x) => x.event === ev).map((x) => x.payload);
    // anon:removed: D (bị xóa), C (rời), B (chuyển quyền rồi rời) – mỗi người đúng 1 lần
    expect(names(d, 'anon:removed')).toEqual([{ groupId: gid, reason: 'removed' }]);
    expect(names(c, 'anon:removed')).toEqual([{ groupId: gid, reason: 'left' }]);
    expect(names(b, 'anon:removed')).toEqual([{ groupId: gid, reason: 'left' }]);
    expect(names(a, 'anon:removed')).toEqual([]);
    // anon:owner_granted: B (lần 1), rồi A (lần 2) – không ai khác
    expect(names(b, 'anon:owner_granted')).toEqual([{ groupId: gid }]);
    expect(names(a, 'anon:owner_granted')).toEqual([{ groupId: gid }]);
    for (const p of [c, d, e]) expect(names(p, 'anon:owner_granted')).toEqual([]);
    expect(events.get(e)).toEqual([]);

    const logs = t.logs.join('\n');
    expect(logs).not.toContain(GROUP_NAME);
    expect(logs).not.toContain('Tin bí mật của B');
    for (const al of aliases) {
      expect(logs).not.toContain(aliasLabel(al));
      expect(logs).not.toContain(`"${al.code}"`);
      expect(logs).not.toContain(`"${al.name}"`);
    }
    for (const s of ALL.map((u) => u.displayName)) expect(logs).not.toContain(s);
  });
});
