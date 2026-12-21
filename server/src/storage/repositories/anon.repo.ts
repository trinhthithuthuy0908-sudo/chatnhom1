/**
 * Truy cập 5 bảng anon_* của AD – Nhóm chat ẩn danh (ERD 3.11; LLD 3.14). MỌI câu SQL của AD nằm ở đây
 * (HLD G-01). Thời gian luôn do ứng dụng truyền vào (`now`, theo ctx.clock), không dùng now() của CSDL
 * (ERD 3.11.4): chuỗi ISO-8601 UTC đủ mili giây, so sánh đúng thứ tự trên cả SQLite và PostgreSQL.
 *
 * Hàm nhận `tx` khi phải chạy trong giao dịch của service; hàm chỉ đọc mặc định dùng `db`.
 * Không hàm nào trả danh tính (user_id, tên) ra ngoài, trừ những chỗ service cần để phát sự kiện
 * (memberUserIds) và tên hiển thị của người được mời cho màn hình duyệt (R-AD-08).
 */
import { sql } from 'kysely';
import type { Db } from '../db';
import { isPostgres } from '../dialect';
import type { AnonInvitesTable } from '../schema';

export type AnonMemberRow = { role: 'owner' | 'member'; aliasCode: string };
export type AnonInviteStatus = AnonInvitesTable['status'];
export type PendingStatus = 'pending_owner' | 'pending_invitee';
const PENDING: PendingStatus[] = ['pending_owner', 'pending_invitee'];

export type AnonInviteRow = {
  id: number;
  groupId: number;
  inviteeId: number;
  status: AnonInviteStatus;
  expiresAt: string;
};

/** Một dòng `anon_messages` dùng nội bộ máy chủ. `senderId` CHỈ dùng để tính `mine`, không bao giờ trả ra ngoài. */
export type AnonMessageRow = {
  id: number;
  groupId: number;
  senderId: number | null;
  senderAliasCode: string | null;
  type: 'text' | 'system';
  content: string;
  clientMsgId: string | null;
  createdAt: string;
  expiresAt: string;
};

const MESSAGE_COLUMNS = [
  'id',
  'group_id as groupId',
  'sender_id as senderId',
  'sender_alias_code as senderAliasCode',
  'type',
  'content',
  'client_msg_id as clientMsgId',
  'created_at as createdAt',
  'expires_at as expiresAt',
] as const;

export function anonRepo(db: Db) {
  return {
    // ---------- Nhóm ----------

    /** B1 – INSERT nhóm, trả id */
    async insertGroup(tx: Db, name: string, createdBy: number, now: string): Promise<number> {
      const row = await tx
        .insertInto('anon_groups')
        .values({ name, created_by: createdBy, created_at: now })
        .returning('id')
        .executeTakeFirstOrThrow();
      return row.id;
    },

    async findGroup(groupId: number, tx: Db = db): Promise<{ id: number; name: string } | undefined> {
      return tx.selectFrom('anon_groups').select(['id', 'name']).where('id', '=', groupId).executeTakeFirst();
    },

    /**
     * Khóa dòng nhóm để các thay đổi trên cùng một nhóm (mời, duyệt, đồng ý) chạy lần lượt (ERD RB-AD-04).
     * PostgreSQL: `SELECT … FOR UPDATE`; SQLite: không cần (withTx dùng BEGIN IMMEDIATE).
     * Trả false nếu nhóm không còn (vừa bị giải tán).
     */
    async lockGroup(tx: Db, groupId: number): Promise<boolean> {
      const { rows } = isPostgres(tx)
        ? await sql<{ id: number }>`SELECT id FROM anon_groups WHERE id = ${groupId} FOR UPDATE`.execute(tx)
        : await sql<{ id: number }>`SELECT id FROM anon_groups WHERE id = ${groupId}`.execute(tx);
      return rows.length > 0;
    },

    /** B4 – giải tán: CASCADE xóa thành viên, biệt danh đã dùng, lời mời, tin (ERD QA8) */
    async deleteGroup(tx: Db, groupId: number): Promise<number> {
      const res = await tx.deleteFrom('anon_groups').where('id', '=', groupId).executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    /** B2 – nhóm mà `userId` đang là thành viên (R-AD-02) */
    async listGroupsOf(
      userId: number,
    ): Promise<{ id: number; name: string; role: 'owner' | 'member'; aliasCode: string }[]> {
      const rows = await db
        .selectFrom('anon_members as m')
        .innerJoin('anon_groups as g', 'g.id', 'm.group_id')
        .select(['g.id as id', 'g.name as name', 'm.role as role', 'm.alias_code as aliasCode'])
        .where('m.user_id', '=', userId)
        .execute();
      return rows;
    },

    // ---------- Thành viên và biệt danh ----------

    /** ERD QA1 – kiểm tra thành viên ở MỌI thao tác AD; undefined = không phải thành viên (GR-AD-01) */
    async findMember(groupId: number, userId: number, tx: Db = db): Promise<AnonMemberRow | undefined> {
      return tx
        .selectFrom('anon_members')
        .select(['role', 'alias_code as aliasCode'])
        .where('group_id', '=', groupId)
        .where('user_id', '=', userId)
        .executeTakeFirst();
    },

    /** Mọi biệt danh ĐÃ TỪNG cấp trong nhóm (R-AD-12) */
    async usedAliasCodes(tx: Db, groupId: number): Promise<string[]> {
      const rows = await tx.selectFrom('anon_used_aliases').select('alias_code').where('group_id', '=', groupId).execute();
      return rows.map((r) => r.alias_code);
    },

    /** Ghi biệt danh vào danh sách đã dùng TRƯỚC khi thêm thành viên (ERD 3.11.4); trùng → vi phạm khóa chính */
    async insertUsedAlias(tx: Db, groupId: number, aliasCode: string): Promise<void> {
      await tx.insertInto('anon_used_aliases').values({ group_id: groupId, alias_code: aliasCode }).execute();
    },

    async insertMember(
      tx: Db,
      m: { groupId: number; userId: number; role: 'owner' | 'member'; aliasCode: string; now: string },
    ): Promise<void> {
      await tx
        .insertInto('anon_members')
        .values({ group_id: m.groupId, user_id: m.userId, role: m.role, alias_code: m.aliasCode, joined_at: m.now })
        .execute();
    },

    /**
     * Xóa dòng thành viên; dòng `anon_used_aliases` ở lại nên biệt danh không được cấp lại (ERD R-07).
     * Dùng cho rời nhóm (B16), xóa thành viên (B14), chuyển quyền rồi rời (B15).
     */
    async deleteMember(tx: Db, groupId: number, userId: number): Promise<number> {
      const res = await tx
        .deleteFrom('anon_members')
        .where('group_id', '=', groupId)
        .where('user_id', '=', userId)
        .executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    /** Mã biệt danh của mọi thành viên hiện tại – KHÔNG kèm user_id, vai trò (R-AD-13, R-AD-14) */
    async memberAliasCodes(groupId: number, tx: Db = db): Promise<string[]> {
      const rows = await tx.selectFrom('anon_members').select('alias_code').where('group_id', '=', groupId).execute();
      return rows.map((r) => r.alias_code);
    },

    /** Người nhận sự kiện, lấy TẠI THỜI ĐIỂM PHÁT (LLD 3.14.5) – chỉ dùng nội bộ máy chủ */
    async memberUserIds(groupId: number, tx: Db = db): Promise<number[]> {
      const rows = await tx.selectFrom('anon_members').select('user_id').where('group_id', '=', groupId).execute();
      return rows.map((r) => r.user_id);
    },

    /** B14 – thành viên hiện tại mang biệt danh `aliasCode`; undefined nếu không còn ai (GR-AD-01) – chỉ dùng nội bộ */
    async findMemberByAlias(
      tx: Db,
      groupId: number,
      aliasCode: string,
    ): Promise<{ userId: number; role: 'owner' | 'member' } | undefined> {
      return tx
        .selectFrom('anon_members')
        .select(['user_id as userId', 'role'])
        .where('group_id', '=', groupId)
        .where('alias_code', '=', aliasCode)
        .executeTakeFirst();
    },

    /** B15 bước 1 – hạ trưởng nhóm hiện tại (phải chạy TRƯỚC khi nâng – IX-AM3, ERD QA7) */
    async demoteOwner(tx: Db, groupId: number, userId: number): Promise<number> {
      const res = await tx
        .updateTable('anon_members')
        .set({ role: 'member' })
        .where('group_id', '=', groupId)
        .where('user_id', '=', userId)
        .where('role', '=', 'owner')
        .executeTakeFirst();
      return Number(res.numUpdatedRows);
    },

    /**
     * B15 bước 2 – nâng thành viên mang biệt danh `aliasCode` (không phải `exceptUserId`) lên trưởng nhóm.
     * Trả mã người nhận quyền, hoặc undefined nếu biệt danh không còn là thành viên (ANON_TRANSFER_TARGET_INVALID).
     */
    async promoteByAlias(tx: Db, groupId: number, aliasCode: string, exceptUserId: number): Promise<number | undefined> {
      const target = await tx
        .selectFrom('anon_members')
        .select('user_id')
        .where('group_id', '=', groupId)
        .where('alias_code', '=', aliasCode)
        .where('user_id', '<>', exceptUserId)
        .executeTakeFirst();
      if (!target) return undefined;
      await tx
        .updateTable('anon_members')
        .set({ role: 'owner' })
        .where('group_id', '=', groupId)
        .where('user_id', '=', target.user_id)
        .execute();
      return target.user_id;
    },

    async ownerUserId(groupId: number, tx: Db = db): Promise<number | undefined> {
      const row = await tx
        .selectFrom('anon_members')
        .select('user_id')
        .where('group_id', '=', groupId)
        .where('role', '=', 'owner')
        .executeTakeFirst();
      return row?.user_id;
    },

    async countMembers(groupId: number, tx: Db = db): Promise<number> {
      const row = await tx
        .selectFrom('anon_members')
        .select((eb) => eb.fn.countAll<number>().as('n'))
        .where('group_id', '=', groupId)
        .executeTakeFirstOrThrow();
      return Number(row.n);
    },

    // ---------- Lời mời ----------

    /** Số lời mời theo trạng thái, CHỈ tính lời mời còn hạn (R-AD-09: pending_invitee; R-AD-08a: pending_owner) */
    async countPending(groupId: number, status: PendingStatus, now: string, tx: Db = db): Promise<number> {
      const row = await tx
        .selectFrom('anon_invites')
        .select((eb) => eb.fn.countAll<number>().as('n'))
        .where('group_id', '=', groupId)
        .where('status', '=', status)
        .where('expires_at', '>', now)
        .executeTakeFirstOrThrow();
      return Number(row.n);
    },

    /** R-AD-10a: lời mời chờ đã quá hạn của một người trong nhóm → `expired`, để không chặn lời mời mới (IX-AI1) */
    async expireStale(tx: Db, groupId: number, inviteeId: number, now: string): Promise<void> {
      await tx
        .updateTable('anon_invites')
        .set({ status: 'expired', decided_at: now })
        .where('group_id', '=', groupId)
        .where('invitee_id', '=', inviteeId)
        .where('status', 'in', PENDING)
        .where('expires_at', '<=', now)
        .execute();
    },

    /** R-AD-06: người này đang có lời mời chờ còn hạn trong nhóm */
    async hasPending(tx: Db, groupId: number, inviteeId: number, now: string): Promise<boolean> {
      const row = await tx
        .selectFrom('anon_invites')
        .select('id')
        .where('group_id', '=', groupId)
        .where('invitee_id', '=', inviteeId)
        .where('status', 'in', PENDING)
        .where('expires_at', '>', now)
        .executeTakeFirst();
      return row !== undefined;
    },

    async insertInvite(
      tx: Db,
      i: { groupId: number; inviteeId: number; inviterId: number; status: PendingStatus; now: string; expiresAt: string },
    ): Promise<number> {
      const row = await tx
        .insertInto('anon_invites')
        .values({
          group_id: i.groupId,
          invitee_id: i.inviteeId,
          inviter_id: i.inviterId,
          status: i.status,
          created_at: i.now,
          expires_at: i.expiresAt,
          decided_at: null,
        })
        .returning('id')
        .executeTakeFirstOrThrow();
      return row.id;
    },

    /** Lời mời ĐANG CHỜ, CÒN HẠN của một nhóm; undefined nếu không thuộc nhóm / đã xử lý / hết hạn (GR-AD-01) */
    async findPendingInGroup(
      tx: Db,
      groupId: number,
      inviteId: number,
      statuses: PendingStatus[],
      now: string,
    ): Promise<AnonInviteRow | undefined> {
      return tx
        .selectFrom('anon_invites')
        .select(['id', 'group_id as groupId', 'invitee_id as inviteeId', 'status', 'expires_at as expiresAt'])
        .where('id', '=', inviteId)
        .where('group_id', '=', groupId)
        .where('status', 'in', statuses)
        .where('expires_at', '>', now)
        .executeTakeFirst();
    },

    /** Lời mời `pending_invitee` còn hạn gửi tới `inviteeId` (B18, B19 – AP-AD-04) */
    async findPendingForInvitee(
      tx: Db,
      inviteId: number,
      inviteeId: number,
      now: string,
    ): Promise<AnonInviteRow | undefined> {
      return tx
        .selectFrom('anon_invites')
        .select(['id', 'group_id as groupId', 'invitee_id as inviteeId', 'status', 'expires_at as expiresAt'])
        .where('id', '=', inviteId)
        .where('invitee_id', '=', inviteeId)
        .where('status', '=', 'pending_invitee')
        .where('expires_at', '>', now)
        .executeTakeFirst();
    },

    /**
     * Đổi trạng thái lời mời nếu nó vẫn ở một trong `from` (tránh hai thao tác chồng nhau).
     * `expiresAt` chỉ truyền khi duyệt (R-AD-10a: đặt lại hạn). `decided_at` chỉ ghi khi sang trạng thái kết thúc.
     */
    async setInviteStatus(
      tx: Db,
      inviteId: number,
      from: PendingStatus[],
      to: AnonInviteStatus,
      now: string,
      expiresAt?: string,
    ): Promise<number> {
      const final = to !== 'pending_owner' && to !== 'pending_invitee';
      const res = await tx
        .updateTable('anon_invites')
        .set({
          status: to,
          ...(final ? { decided_at: now } : {}),
          ...(expiresAt ? { expires_at: expiresAt } : {}),
        })
        .where('id', '=', inviteId)
        .where('status', 'in', from)
        .executeTakeFirst();
      return Number(res.numUpdatedRows);
    },

    /** Một lời mời cho màn hình duyệt, kèm tên hiển thị THẬT của người được mời (R-AD-08); KHÔNG có người đề xuất */
    async inviteForOwner(
      inviteId: number,
      tx: Db = db,
    ): Promise<{ id: number; status: PendingStatus; expiresAt: string; inviteeDisplayName: string } | undefined> {
      const row = await tx
        .selectFrom('anon_invites as i')
        .innerJoin('users as u', 'u.id', 'i.invitee_id')
        .select(['i.id as id', 'i.status as status', 'i.expires_at as expiresAt', 'u.display_name as inviteeDisplayName'])
        .where('i.id', '=', inviteId)
        .executeTakeFirst();
      if (!row || (row.status !== 'pending_owner' && row.status !== 'pending_invitee')) return undefined;
      return { ...row, status: row.status };
    },

    /** B10 – lời mời đang chờ, còn hạn của nhóm (R-AD-08a), cũ trước */
    async listPendingForOwner(
      groupId: number,
      now: string,
    ): Promise<{ id: number; status: PendingStatus; expiresAt: string; inviteeDisplayName: string }[]> {
      const rows = await db
        .selectFrom('anon_invites as i')
        .innerJoin('users as u', 'u.id', 'i.invitee_id')
        .select(['i.id as id', 'i.status as status', 'i.expires_at as expiresAt', 'u.display_name as inviteeDisplayName'])
        .where('i.group_id', '=', groupId)
        .where('i.status', 'in', PENDING)
        .where('i.expires_at', '>', now)
        .orderBy('i.id')
        .execute();
      return rows.map((r) => ({ ...r, status: r.status as PendingStatus }));
    },

    /** B17 – lời mời `pending_invitee` còn hạn gửi tới tôi: chỉ tên nhóm, KHÔNG có người mời (R-AD-07) */
    async listForInvitee(
      inviteeId: number,
      now: string,
    ): Promise<{ id: number; groupName: string; expiresAt: string }[]> {
      return db
        .selectFrom('anon_invites as i')
        .innerJoin('anon_groups as g', 'g.id', 'i.group_id')
        .select(['i.id as id', 'g.name as groupName', 'i.expires_at as expiresAt'])
        .where('i.invitee_id', '=', inviteeId)
        .where('i.status', '=', 'pending_invitee')
        .where('i.expires_at', '>', now)
        .orderBy('i.id')
        .execute();
    },

    // ---------- Tin nhắn (AD-04) ----------

    /** ERD QA3 – lớp (a) của R-AD-19: xóa tin hết hạn của MỘT nhóm, trả số dòng đã xóa */
    async purgeExpiredInGroup(groupId: number, now: string, tx: Db = db): Promise<number> {
      const res = await tx
        .deleteFrom('anon_messages')
        .where('group_id', '=', groupId)
        .where('expires_at', '<=', now)
        .executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    /** ERD QA4 – lớp (b) của R-AD-19: xóa MỌI tin hết hạn, trả (nhóm, mã tin) để báo thành viên */
    async purgeExpiredAll(now: string): Promise<{ groupId: number; id: number }[]> {
      return db
        .deleteFrom('anon_messages')
        .where('expires_at', '<=', now)
        .returning(['group_id as groupId', 'id'])
        .execute();
    },

    /**
     * ERD QA2 – trang tin CÒN HẠN của nhóm (R-AD-16a, R-AD-18), tăng dần theo id. Lấy `limit + 1` dòng để biết
     * còn tin cũ hơn không. `after`: tin mới hơn (tải bù sau khi kết nối lại), tăng dần, tối đa `limit + 1`.
     */
    async pageMessages(
      groupId: number,
      now: string,
      opts: { before?: number; after?: number; limit: number },
    ): Promise<{ rows: AnonMessageRow[]; hasMore: boolean }> {
      let q = db
        .selectFrom('anon_messages')
        .select(MESSAGE_COLUMNS)
        .where('group_id', '=', groupId)
        .where('expires_at', '>', now);
      if (opts.after !== undefined) {
        const rows = await q.where('id', '>', opts.after).orderBy('id', 'asc').limit(opts.limit + 1).execute();
        return { rows: rows.slice(0, opts.limit), hasMore: rows.length > opts.limit };
      }
      if (opts.before !== undefined) q = q.where('id', '<', opts.before);
      const rows = await q.orderBy('id', 'desc').limit(opts.limit + 1).execute();
      return { rows: rows.slice(0, opts.limit).reverse(), hasMore: rows.length > opts.limit };
    },

    /** B7 – xóa MỘT tin còn hạn của nhóm (R-AD-24); 0 = tin không thuộc nhóm hoặc đã hết hạn (GR-AD-01) */
    async deleteMessage(tx: Db, groupId: number, messageId: number, now: string): Promise<number> {
      const res = await tx
        .deleteFrom('anon_messages')
        .where('id', '=', messageId)
        .where('group_id', '=', groupId)
        .where('expires_at', '>', now)
        .executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    /** B8 – xóa MỌI tin của nhóm, kể cả tin hệ thống (R-AD-25) */
    async deleteAllMessages(tx: Db, groupId: number): Promise<number> {
      const res = await tx.deleteFrom('anon_messages').where('group_id', '=', groupId).executeTakeFirst();
      return Number(res.numDeletedRows);
    },

    async findMessage(id: number, tx: Db = db): Promise<AnonMessageRow | undefined> {
      return tx.selectFrom('anon_messages').select(MESSAGE_COLUMNS).where('id', '=', id).executeTakeFirst();
    },

    /** R-AD-21 – tin đã lưu với cùng mã chống trùng của cùng người gửi trong nhóm (IX-ANM3) */
    async findByClientMsgId(
      tx: Db,
      groupId: number,
      senderId: number,
      clientMsgId: string,
    ): Promise<AnonMessageRow | undefined> {
      return tx
        .selectFrom('anon_messages')
        .select(MESSAGE_COLUMNS)
        .where('group_id', '=', groupId)
        .where('sender_id', '=', senderId)
        .where('client_msg_id', '=', clientMsgId)
        .executeTakeFirst();
    },

    /** ERD QA5 – số tin người này đã gửi trong nhóm kể từ `since` (cửa sổ 60 giây – R-AD-21), đếm trên CSDL */
    async countSentSince(tx: Db, groupId: number, senderId: number, since: string): Promise<number> {
      const row = await tx
        .selectFrom('anon_messages')
        .select((eb) => eb.fn.countAll<number>().as('n'))
        .where('group_id', '=', groupId)
        .where('sender_id', '=', senderId)
        .where('created_at', '>', since)
        .executeTakeFirstOrThrow();
      return Number(row.n);
    },

    /** Lưu tin văn bản; thời điểm và hạn do máy chủ ghi (AP-AD-09) */
    async insertTextMessage(
      tx: Db,
      m: {
        groupId: number;
        senderId: number;
        aliasCode: string;
        content: string;
        clientMsgId: string;
        now: string;
        expiresAt: string;
      },
    ): Promise<number> {
      const row = await tx
        .insertInto('anon_messages')
        .values({
          group_id: m.groupId,
          sender_id: m.senderId,
          sender_alias_code: m.aliasCode,
          type: 'text',
          content: m.content,
          client_msg_id: m.clientMsgId,
          created_at: m.now,
          expires_at: m.expiresAt,
        })
        .returning('id')
        .executeTakeFirstOrThrow();
      return row.id;
    },

    // ---------- Tin hệ thống ----------

    /** Tin hệ thống S-AD-xx: không có người gửi, không có mã chống trùng; cũng hết hạn như tin thường (R-AD-27) */
    async insertSystemMessage(
      tx: Db,
      m: { groupId: number; content: string; now: string; expiresAt: string },
    ): Promise<number> {
      const row = await tx
        .insertInto('anon_messages')
        .values({
          group_id: m.groupId,
          sender_id: null,
          sender_alias_code: null,
          type: 'system',
          content: m.content,
          client_msg_id: null,
          created_at: m.now,
          expires_at: m.expiresAt,
        })
        .returning('id')
        .executeTakeFirstOrThrow();
      return row.id;
    },
  };
}

export type AnonRepo = ReturnType<typeof anonRepo>;
