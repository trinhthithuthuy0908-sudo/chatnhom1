/**
 * Helper cho test AD – Nhóm chat ẩn danh (dữ liệu giả, không phải dữ liệu thật).
 * - expectNoIdentity(): R-AD-14 / NFR-14 / D-AD-02 – duyệt ĐỆ QUY mọi phản hồi API và payload sự kiện,
 *   báo lỗi nếu có khóa mang danh tính (userId, username, displayName, inviterId, senderId, role…) hoặc
 *   chuỗi chứa tên đăng nhập / tên hiển thị của bất kỳ ai. Ngoại lệ phải khai báo tường minh bằng `allow`
 *   (chỉ có tên người được mời ở màn hình duyệt của trưởng nhóm – R-AD-08). Dùng lại ở các giai đoạn sau.
 * - recordAnonEvents(): ghi lại MỌI sự kiện `anon:*` một kết nối nhận được.
 * - seed*(): chèn thẳng dữ liệu (bỏ qua kiểm tra nghiệp vụ) để dựng nhanh nhóm 49 người, lời mời cũ…
 * - postAnon(), anonMessageIds(): gửi tin qua B6 và đọc thẳng CSDL các tin còn lưu của nhóm (AD-04).
 */
import { randomUUID } from 'node:crypto';
import { expect } from 'vitest';
import type { Socket } from 'socket.io-client';
import type { AnonJoinedResponse } from '@chat/shared';
import type { TestUser } from './factories';
import { http, type Person } from './people';
import type { TestServer } from './testServer';

/** Tên khóa không bao giờ được xuất hiện trong dữ liệu AD trả ra (R-AD-13, R-AD-14, R-AD-07, R-AD-08a, R-AD-15) */
const FORBIDDEN_KEY =
  /^(user_?id|user_?ids|users?|username|display_?name|inviter|inviter_?id|invitee|invitee_?id|sender|sender_?id|created_?by|owner|owner_?id|member_?id|members|role|roles|password.*|token.*|session.*)$/i;

export type IdentityOptions = {
  /** Đường dẫn được phép chứa danh tính, ví dụ `invite.invitee.displayName` (R-AD-08) */
  allow?: RegExp;
  /** Nhãn để biết phản hồi nào sai */
  label?: string;
};

/** Danh sách tài khoản test có trong kịch bản: mọi tên đăng nhập và tên hiển thị đều bị cấm xuất hiện */
export function identityStrings(users: readonly TestUser[]): string[] {
  return users.flatMap((u) => [u.username, u.displayName]);
}

/** Thu thập các vi phạm: [đường dẫn, lý do] */
export function findIdentityLeaks(payload: unknown, forbidden: readonly string[], allow?: RegExp): string[] {
  const leaks: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (allow && allow.test(path)) return;
    if (typeof v === 'string') {
      const hit = forbidden.find((s) => v.includes(s));
      if (hit) leaks.push(`${path || '(gốc)'}: chứa "${hit}"`);
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((x, i) => walk(x, path ? `${path}.${i}` : String(i)));
      return;
    }
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        const p = path ? `${path}.${k}` : k;
        if (allow && allow.test(p)) continue;
        if (FORBIDDEN_KEY.test(k)) leaks.push(`${p}: khóa mang danh tính`);
        walk(x, p);
      }
    }
  };
  walk(payload, '');
  return leaks;
}

export function expectNoIdentity(payload: unknown, forbidden: readonly string[], opts: IdentityOptions = {}): void {
  expect(findIdentityLeaks(payload, forbidden, opts.allow), opts.label).toEqual([]);
}

/** Ngoại lệ R-AD-08: tên hiển thị THẬT của người được mời trong dữ liệu màn hình duyệt (B9 trưởng nhóm, B10, B11) */
export const OWNER_INVITE_ALLOW = /^(invite|items\.\d+)\.invitee(\.displayName)?$/;

export type RecordedEvent = { event: string; payload: unknown };

/** Ghi lại mọi sự kiện `anon:*` mà kết nối nhận được (để quét danh tính và kiểm tra người nhận) */
export function recordAnonEvents(socket: Socket): RecordedEvent[] {
  const got: RecordedEvent[] = [];
  socket.onAny((event: string, payload: unknown) => {
    if (event.startsWith('anon:')) got.push({ event, payload });
  });
  return got;
}

// ---------- Thao tác nhanh qua API ----------

export async function createAnonGroup(t: TestServer, p: Person, name = 'Hội trà chiều'): Promise<AnonJoinedResponse> {
  const r = await http(t, p).post('/api/anon-groups', { name });
  expect(r.status).toBe(201);
  return r.body as AnonJoinedResponse;
}

/** Trưởng nhóm mời → trả id lời mời */
export async function inviteAs(t: TestServer, owner: Person, groupId: number, userId: number): Promise<number> {
  const r = await http(t, owner).post(`/api/anon-groups/${groupId}/invites`, { userId });
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  return r.body.invite.id as number;
}

/** Trưởng nhóm mời rồi người được mời đồng ý → trả phản hồi B18 */
export async function addToGroup(t: TestServer, owner: Person, groupId: number, who: Person): Promise<AnonJoinedResponse> {
  const inviteId = await inviteAs(t, owner, groupId, who.id);
  const r = await http(t, who).post(`/api/anon-invites/${inviteId}/accept`);
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  return r.body as AnonJoinedResponse;
}

/** B6 – gửi tin qua kênh yêu cầu; `clientMsgId` mặc định là UUID mới */
export function postAnon(t: TestServer, p: Person, groupId: number | string, content: unknown, clientMsgId: string = randomUUID()) {
  return http(t, p).post(`/api/anon-groups/${groupId}/messages`, { content, clientMsgId });
}

/** Mã các tin của nhóm CÒN NẰM trong CSDL (đọc thẳng, không qua API – để kiểm tra xóa vật lý R-AD-19) */
export async function anonMessageIds(t: TestServer, groupId: number): Promise<number[]> {
  const rows = await t.query<{ id: number }>('SELECT id FROM anon_messages WHERE group_id = ? ORDER BY id', [groupId]);
  return rows.map((r) => Number(r.id));
}

// ---------- Chèn thẳng dữ liệu (factory) ----------

const iso = (d: Date) => d.toISOString();

/** Tạo `n` tài khoản giả (không đăng nhập được) và cho vào nhóm làm thành viên thường */
export async function seedMembers(t: TestServer, groupId: number, n: number, prefix = 'gia'): Promise<number[]> {
  const now = iso(new Date());
  const ids: number[] = [];
  for (let i = 0; i < n; i++) {
    const username = `${prefix}.${groupId}.${i}`;
    await t.query(
      `INSERT INTO users (username, password_hash, display_name, display_name_search, created_at, updated_at)
       VALUES (?, 'x', ?, ?, ?, ?)`,
      [username, `Giả ${i}`, `giả ${i}`, now, now],
    );
    const id = Number((await t.query<{ id: number }>('SELECT id FROM users WHERE username = ?', [username]))[0]!.id);
    const alias = `seed-${i}`;
    await t.query('INSERT INTO anon_used_aliases (group_id, alias_code) VALUES (?, ?)', [groupId, alias]);
    await t.query(
      `INSERT INTO anon_members (group_id, user_id, role, alias_code, joined_at) VALUES (?, ?, 'member', ?, ?)`,
      [groupId, id, alias, now],
    );
    ids.push(id);
  }
  return ids;
}

/** Chèn một lời mời với trạng thái và thời điểm tùy ý (bỏ qua kiểm tra giới hạn) */
export async function seedInvite(
  t: TestServer,
  i: { groupId: number; inviteeId: number; inviterId: number; status: string; createdAt?: Date; ttlDays?: number },
): Promise<number> {
  const created = i.createdAt ?? new Date();
  const expires = new Date(created.getTime() + (i.ttlDays ?? 7) * 24 * 3600 * 1000);
  await t.query(
    `INSERT INTO anon_invites (group_id, invitee_id, inviter_id, status, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [i.groupId, i.inviteeId, i.inviterId, i.status, iso(created), iso(expires)],
  );
  const rows = await t.query<{ id: number }>('SELECT max(id) AS id FROM anon_invites');
  return Number(rows[0]!.id);
}

export const ANON_TABLES = ['anon_groups', 'anon_members', 'anon_used_aliases', 'anon_invites', 'anon_messages'] as const;

/** Số dòng của nhóm trong từng bảng anon_* */
export async function anonRowsOf(t: TestServer, groupId: number): Promise<Record<(typeof ANON_TABLES)[number], number>> {
  const out = {} as Record<(typeof ANON_TABLES)[number], number>;
  for (const table of ANON_TABLES) {
    const col = table === 'anon_groups' ? 'id' : 'group_id';
    const rows = await t.query<{ n: number }>(`SELECT count(*) AS n FROM ${table} WHERE ${col} = ?`, [groupId]);
    out[table] = Number(rows[0]!.n);
  }
  return out;
}

export async function inviteStatus(t: TestServer, inviteId: number): Promise<string> {
  return (await t.query<{ status: string }>('SELECT status FROM anon_invites WHERE id = ?', [inviteId]))[0]!.status;
}
