/**
 * Module anon – AD Nhóm chat ẩn danh (LLD 3.14.8, 3.14.9): AD-01 (tạo nhóm, danh sách), AD-02 (mời, đề xuất,
 * duyệt, từ chối, hủy, đồng ý, từ chối lời mời), AD-03 (biệt danh), AD-04 (đọc, gửi tin, tự xóa lớp (a) – lớp (b)
 * ở purge.ts), AD-05 (xóa tin, xóa toàn bộ hội thoại, xóa thành viên) và AD-06 (rời nhóm, chuyển quyền, giải tán).
 *
 * Quy tắc chung:
 * - `me` LUÔN lấy từ phiên (LLD C-08).
 * - Thứ tự kiểm tra: phiên (401) → thành viên (404, GR-AD-01) → trưởng nhóm (403, GR-AD-02) → dữ liệu và
 *   trạng thái (400, 404, 409, 429). Người ngoài không bao giờ nhận 403, 409 hay 429 (LLD 3.14.6).
 * - Lớp (a) của R-AD-19: assertAnonMember() xóa tin hết hạn của nhóm ngay sau khi xác nhận thành viên, nên MỌI
 *   API/socket có mã nhóm đều dọn tin (LLD 3.14.8). Đồng ý lời mời (B18) cũng dọn nhóm được vào.
 * - Dữ liệu trả ra và payload sự kiện KHÔNG có mã người dùng, tên đăng nhập, tên hiển thị của người khác,
 *   trừ tên người được mời ở màn hình duyệt của trưởng nhóm (R-AD-08, R-AD-14).
 * - Sự kiện chỉ phát SAU khi giao dịch đã COMMIT, tới phòng user:<id> của từng người nhận (ADR-07).
 * - Nhật ký chỉ ghi mã nhóm và mã người dùng, KHÔNG ghi tên nhóm, biệt danh, nội dung (R-AD-15, NFR-16).
 */
import {
  ANON_INVITE_TTL_DAYS,
  ANON_MAX_MEMBERS,
  ANON_PAGE_SIZE,
  ANON_RATE_LIMIT_COUNT,
  ANON_RATE_LIMIT_WINDOW_SECONDS,
  aliasFromCode,
  aliasLabel,
  anonCreateGroupSchema,
  anonInviteBodySchema,
  anonAliasParamSchema,
  anonMessagesQuerySchema,
  anonSendBodySchema,
  anonTransferBodySchema,
  checkAnonMessageContent,
  compareAliases,
  formatMessage,
  normalizeAnonContent,
  type AnonAlias,
  type AnonGroupDetail,
  type AnonGroupDissolvedPayload,
  type AnonGroupSummary,
  type AnonInviteForMe,
  type AnonInviteForOwner,
  type AnonInviteNewPayload,
  type AnonInviteResponse,
  type AnonJoinedResponse,
  type AnonMemberChangedPayload,
  type AnonMessageDeletedPayload,
  type AnonMessageDTO,
  type AnonMessagesClearedPayload,
  type AnonMessageNewPayload,
  type AnonMessagePage,
  type AnonOwnerGrantedPayload,
  type AnonRemovedPayload,
  type AnonSendResponse,
  type AnonTransferResponse,
  type AnonProposedResponse,
  type ListAnonGroupInvitesResponse,
  type ListAnonGroupsResponse,
  type ListMyAnonInvitesResponse,
} from '@chat/shared';
import type { AppContext } from '../../context';
import { AppError } from '../../http/errors';
import { isUniqueViolation, type Db } from '../../storage/db';
import type { AnonMemberRow, AnonMessageRow } from '../../storage/repositories/anon.repo';
import { withTx } from '../../storage/tx';
import { pickAlias } from './aliases';

const DAY_MS = 24 * 3600 * 1000;
/** Số lần thử lại khi hai người được cấp trùng biệt danh cùng lúc (LLD 3.14.9.2 [TK]) */
const ALIAS_RETRIES = 3;

export type AnonInviteResult =
  | { status: 201; body: AnonInviteResponse }
  | { status: 202; body: AnonProposedResponse };

export function createAnonService(ctx: AppContext) {
  const { anon, users } = ctx.repos;
  const iso = (d: Date) => d.toISOString();
  const plusMs = (d: Date, ms: number) => iso(new Date(d.getTime() + ms));

  /**
   * LLD 3.14.8 – không phải thành viên hiện tại → 404 giống hệt nhóm không tồn tại (GR-AD-01).
   * Là thành viên → xóa tin hết hạn của nhóm (lớp (a) của R-AD-19, ERD QA3) rồi mới làm tiếp.
   */
  async function assertAnonMember(groupId: number, me: number, tx: Db = ctx.db): Promise<AnonMemberRow> {
    const row = await anon.findMember(groupId, me, tx);
    if (!row) {
      ctx.log.warn('access_denied', { userId: me, anonGroupId: groupId });
      throw new AppError('CONVERSATION_NOT_FOUND');
    }
    await anon.purgeExpiredInGroup(groupId, iso(ctx.clock()), tx);
    return row;
  }

  /** Hạn của tin ghi lúc `now` (R-AD-17): thời điểm máy chủ ghi + ANON_MESSAGE_TTL_SECONDS */
  const messageExpiry = (now: Date) => plusMs(now, ctx.config.anonMessageTtlSeconds * 1000);

  /**
   * Dựng tin cho MỘT người xem: không có mã người gửi; `mine` = tin văn bản do chính người xem gửi
   * (R-AD-12, R-AD-14); biệt danh là biệt danh LÚC GỬI (R-AD-26).
   */
  const toMessageDTO = (r: AnonMessageRow, viewer: number): AnonMessageDTO => ({
    id: r.id,
    groupId: r.groupId,
    type: r.type,
    content: r.content,
    alias: r.type === 'text' && r.senderAliasCode ? aliasFromCode(r.senderAliasCode) : null,
    mine: r.type === 'text' && r.senderId === viewer,
    createdAt: r.createdAt,
    expiresAt: r.expiresAt,
  });

  /** `anon:message_new` tới từng thành viên HIỆN TẠI (lấy lúc phát), payload dựng riêng từng người (LLD 3.14.5) */
  async function emitMessageNew(messageId: number): Promise<void> {
    const row = await anon.findMessage(messageId);
    if (!row) return; // vừa bị xóa – không phát
    for (const userId of await anon.memberUserIds(row.groupId)) {
      const payload: AnonMessageNewPayload = { groupId: row.groupId, message: toMessageDTO(row, userId) };
      ctx.realtime.emitToUser(userId, 'anon:message_new', payload);
    }
  }

  /** Chỉ gọi SAU assertAnonMember: thành viên thường → 403 (GR-AD-02) */
  function assertAnonOwner(member: AnonMemberRow): void {
    if (member.role !== 'owner') throw new AppError('ANON_NOT_OWNER');
  }

  /** Cấp biệt danh chưa từng dùng trong nhóm rồi thêm thành viên (R-AD-11, R-AD-12) – trong giao dịch */
  async function joinWithAlias(tx: Db, groupId: number, userId: number, role: 'owner' | 'member', now: string) {
    const aliasCode = pickAlias(await anon.usedAliasCodes(tx, groupId));
    await anon.insertUsedAlias(tx, groupId, aliasCode); // ghi TRƯỚC thành viên (ERD 3.11.4)
    await anon.insertMember(tx, { groupId, userId, role, aliasCode, now });
    return aliasCode;
  }

  /** Thử lại cả giao dịch khi vi phạm khóa duy nhất (cấp trùng biệt danh trên PostgreSQL) */
  async function withAliasRetry<T>(fn: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await fn();
      } catch (err) {
        if (attempt >= ALIAS_RETRIES || !isUniqueViolation(err)) throw err;
      }
    }
  }

  /** R-AD-09: số thành viên + lời mời `pending_invitee` còn hạn + 1 người mới > 50 → đầy */
  async function assertRoomForInvite(tx: Db, groupId: number, now: string): Promise<void> {
    const used = (await anon.countMembers(groupId, tx)) + (await anon.countPending(groupId, 'pending_invitee', now, tx));
    if (used + 1 > ANON_MAX_MEMBERS) throw new AppError('ANON_GROUP_FULL');
  }

  async function sortedAliases(groupId: number): Promise<AnonAlias[]> {
    return (await anon.memberAliasCodes(groupId)).map((c) => aliasFromCode(c)).sort(compareAliases);
  }

  /** `anon:member_changed` tới từng thành viên HIỆN TẠI; payload không có vai trò, không có danh tính */
  async function emitMemberChanged(groupId: number): Promise<void> {
    const aliases = await sortedAliases(groupId);
    const payload: AnonMemberChangedPayload = { groupId, aliases, memberCount: aliases.length };
    for (const userId of await anon.memberUserIds(groupId)) ctx.realtime.emitToUser(userId, 'anon:member_changed', payload);
  }

  /** Phát một payload GIỐNG NHAU tới từng thành viên HIỆN TẠI (lấy lúc phát – LLD 3.14.5) */
  async function emitToMembers(groupId: number, event: string, payload: object): Promise<void> {
    for (const userId of await anon.memberUserIds(groupId)) ctx.realtime.emitToUser(userId, event, payload);
  }

  /** `anon:removed` – CHỈ tới người bị xóa hoặc người vừa rời, mọi tab; không kèm nội dung (R-AD-26, R-AD-28) */
  function emitRemoved(userId: number, groupId: number, reason: AnonRemovedPayload['reason']): void {
    const payload: AnonRemovedPayload = { groupId, reason };
    ctx.realtime.emitToUser(userId, 'anon:removed', payload);
  }

  /**
   * Thêm tin hệ thống trong giao dịch (R-AD-27): CHỈ biệt danh do hệ thống gán hoặc chữ "Trưởng nhóm", không bao
   * giờ có tên tài khoản, tên đăng nhập, tên hiển thị; hết hạn như tin thường.
   */
  async function insertSystem(tx: Db, groupId: number, key: 'S-AD-02' | 'S-AD-03' | 'S-AD-04' | 'S-AD-05', aliasCode?: string) {
    const nowDate = ctx.clock();
    const content =
      aliasCode === undefined ? formatMessage(key, {}) : formatMessage(key, { 'biệt danh': aliasLabel(aliasFromCode(aliasCode)) });
    return anon.insertSystemMessage(tx, { groupId, content, now: iso(nowDate), expiresAt: messageExpiry(nowDate) });
  }

  /**
   * Mở giao dịch thao tác của trưởng nhóm: khóa dòng nhóm, kiểm tra LẠI thành viên (404, lớp (a)) và trưởng nhóm
   * (403) bên trong giao dịch, để hai thao tác chồng nhau (ví dụ vừa chuyển quyền) không lọt qua.
   */
  async function lockAsOwner(tx: Db, groupId: number, me: number): Promise<AnonMemberRow> {
    if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
    const member = await assertAnonMember(groupId, me, tx);
    assertAnonOwner(member);
    return member;
  }

  function emitInviteNew(userId: number, payload: AnonInviteNewPayload): void {
    ctx.realtime.emitToUser(userId, 'anon:invite_new', payload);
  }

  const toOwnerInvite = (r: {
    id: number;
    status: AnonInviteForOwner['status'];
    expiresAt: string;
    inviteeDisplayName: string;
  }): AnonInviteForOwner => ({
    id: r.id,
    status: r.status,
    expiresAt: r.expiresAt,
    invitee: { displayName: r.inviteeDisplayName },
  });

  return {
    assertAnonMember,
    assertAnonOwner,

    /** B1 – AD-01: người tạo là trưởng nhóm, nhận ngay biệt danh (R-AD-01, R-AD-11, R-AD-12a). Không có tin hệ thống (OQ-91). */
    async createGroup(me: number, input: unknown): Promise<AnonJoinedResponse> {
      const parsed = anonCreateGroupSchema.safeParse(input);
      if (!parsed.success) throw new AppError('GROUP_NAME_INVALID', { fields: { name: 'E-NH01-01' } });
      const { name } = parsed.data;
      const now = iso(ctx.clock());
      const { groupId, aliasCode } = await withAliasRetry(() =>
        withTx(ctx.db, async (tx) => {
          const groupId = await anon.insertGroup(tx, name, me, now);
          const aliasCode = await joinWithAlias(tx, groupId, me, 'owner', now);
          return { groupId, aliasCode };
        }),
      );
      ctx.log.info('anon_group_created', { anonGroupId: groupId });
      return { groupId, groupName: name, myAlias: aliasFromCode(aliasCode) };
    },

    /** B2 – nhóm mình đang là thành viên (R-AD-02), xếp theo tên nhóm */
    async listGroups(me: number): Promise<ListAnonGroupsResponse> {
      const rows = await anon.listGroupsOf(me);
      const items: AnonGroupSummary[] = rows
        .map((r) => ({ id: r.id, name: r.name, myRole: r.role, myAlias: aliasFromCode(r.aliasCode) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'vi') || a.id - b.id);
      return { items };
    },

    /** B3 – thông tin nhóm: biệt danh của tôi, danh sách biệt danh không có vai trò (R-AD-13, R-AD-14, R-AD-14a) */
    async getGroup(me: number, groupId: number): Promise<AnonGroupDetail> {
      const member = await assertAnonMember(groupId, me);
      const group = await anon.findGroup(groupId);
      if (!group) throw new AppError('CONVERSATION_NOT_FOUND');
      const aliases = await sortedAliases(groupId);
      const nowDate = ctx.clock();
      return {
        group: { id: group.id, name: group.name, memberCount: aliases.length, maxMembers: ANON_MAX_MEMBERS },
        myRole: member.role,
        myAlias: aliasFromCode(member.aliasCode),
        aliases,
        ...(member.role === 'owner'
          ? { pendingCount: await anon.countPending(groupId, 'pending_owner', iso(nowDate)) }
          : {}),
        messageTtlSeconds: ctx.config.anonMessageTtlSeconds,
        serverNow: iso(nowDate),
      };
    },

    /** B4 – AD-06 giải tán (R-AD-29b): xóa sạch dữ liệu của nhóm (CASCADE), báo mọi thành viên lúc đó */
    async dissolve(me: number, groupId: number): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const done = await withTx(ctx.db, async (tx) => {
        if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
        const member = await assertAnonMember(groupId, me, tx); // kiểm tra lại trong giao dịch
        assertAnonOwner(member);
        const group = await anon.findGroup(groupId, tx);
        const recipients = await anon.memberUserIds(groupId, tx); // lấy TRƯỚC khi xóa (ERD QA8)
        await anon.deleteGroup(tx, groupId);
        return { groupName: group!.name, recipients };
      });
      ctx.log.info('anon_group_dissolved', { anonGroupId: groupId });
      const payload: AnonGroupDissolvedPayload = { groupId, groupName: done.groupName };
      for (const userId of done.recipients) ctx.realtime.emitToUser(userId, 'anon:group_dissolved', payload);
    },

    /** B5 – AD-04: 50 tin CÒN HẠN mỗi trang, tăng dần theo id (R-AD-16a, R-AD-18; ERD QA2) */
    async listMessages(me: number, groupId: number, query: unknown): Promise<AnonMessagePage> {
      await assertAnonMember(groupId, me); // 404 + lớp (a)
      const parsed = anonMessagesQuerySchema.safeParse(query);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR');
      const { before, after } = parsed.data;
      const serverNow = iso(ctx.clock());
      const { rows, hasMore } = await anon.pageMessages(groupId, serverNow, { before, after, limit: ANON_PAGE_SIZE });
      const nextBefore = hasMore && after === undefined && rows.length > 0 ? rows[0]!.id : null;
      return { items: rows.map((r) => toMessageDTO(r, me)), hasMore, nextBefore, serverNow };
    },

    /**
     * B6 và `anon:send` – AD-04 (LLD 3.14.9.3): thành viên (404, lớp (a)) → nội dung (R-AD-16) → trùng mã
     * (R-AD-21: trả lại tin đã lưu, KHÔNG phát lại) → giới hạn 10 tin/60 giây đếm trên CSDL (429) → LƯU → phát.
     * Người gửi và biệt danh lấy từ phiên và bảng thành viên, không từ payload (AP-AD-09).
     */
    async sendMessage(me: number, groupId: number, input: unknown): Promise<AnonSendResponse> {
      await assertAnonMember(groupId, me);
      const parsed = anonSendBodySchema.safeParse(input);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR');
      const content = normalizeAnonContent(parsed.data.content);
      const contentError = checkAnonMessageContent(content);
      if (contentError) throw new AppError(contentError);
      const { clientMsgId } = parsed.data;
      const nowDate = ctx.clock();
      const now = iso(nowDate);
      const since = plusMs(nowDate, -ANON_RATE_LIMIT_WINDOW_SECONDS * 1000);

      const r = await withTx(ctx.db, async (tx) => {
        // Khóa dòng nhóm: đếm-rồi-ghi của cùng một nhóm chạy lần lượt (PostgreSQL); SQLite đã BEGIN IMMEDIATE
        if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
        const member = await assertAnonMember(groupId, me, tx); // kiểm tra lại + dọn tin hết hạn trong giao dịch
        const old = await anon.findByClientMsgId(tx, groupId, me, clientMsgId);
        if (old && old.expiresAt > now) return { id: old.id, duplicate: true };
        if ((await anon.countSentSince(tx, groupId, me, since)) >= ANON_RATE_LIMIT_COUNT) {
          throw new AppError('ANON_RATE_LIMITED');
        }
        const id = await anon.insertTextMessage(tx, {
          groupId,
          senderId: me,
          aliasCode: member.aliasCode,
          content,
          clientMsgId,
          now,
          expiresAt: messageExpiry(nowDate),
        });
        return { id, duplicate: false };
      });

      // Giao dịch đã COMMIT: tin nằm trong CSDL trước khi phát
      const row = await anon.findMessage(r.id);
      if (!row) throw new Error('anon message missing after commit');
      if (!r.duplicate) await emitMessageNew(r.id);
      return { message: toMessageDTO(row, me), duplicate: r.duplicate };
    },

    /** B7 – AD-05: trưởng nhóm xóa MỘT tin bất kỳ (kể cả tin hệ thống) → biến mất ngay ở mọi thành viên (R-AD-24) */
    async deleteMessage(me: number, groupId: number, messageId: number): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me)); // 404 → 403
      await withTx(ctx.db, async (tx) => {
        await lockAsOwner(tx, groupId, me);
        // Tin không thuộc nhóm hoặc đã hết hạn → 404 giống hệt nhóm không tồn tại (GR-AD-01)
        if ((await anon.deleteMessage(tx, groupId, messageId, iso(ctx.clock()))) === 0) {
          throw new AppError('CONVERSATION_NOT_FOUND');
        }
      });
      const payload: AnonMessageDeletedPayload = { groupId, messageId };
      await emitToMembers(groupId, 'anon:message_deleted', payload);
    },

    /**
     * B8 – AD-05: xóa toàn bộ hội thoại (R-AD-25). Một giao dịch: xóa MỌI tin (kể cả tin hệ thống) rồi thêm đúng
     * 1 tin hệ thống S-AD-05. Sau COMMIT phát `anon:messages_cleared` rồi `anon:message_new` (LLD 3.14.4).
     */
    async clearMessages(me: number, groupId: number): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const systemMessageId = await withTx(ctx.db, async (tx) => {
        await lockAsOwner(tx, groupId, me);
        await anon.deleteAllMessages(tx, groupId);
        return insertSystem(tx, groupId, 'S-AD-05');
      });
      ctx.log.info('anon_messages_cleared', { anonGroupId: groupId });
      const payload: AnonMessagesClearedPayload = { groupId };
      await emitToMembers(groupId, 'anon:messages_cleared', payload);
      await emitMessageNew(systemMessageId);
    },

    /**
     * B14 – AD-05: xóa thành viên theo biệt danh (R-AD-26, R-AD-26a). Người bị xóa mất quyền NGAY (mọi API → 404,
     * không nhận thêm sự kiện vì người nhận lấy lúc phát); tin họ đã gửi giữ biệt danh cũ tới khi hết hạn.
     */
    async removeMember(me: number, groupId: number, aliasParam: string): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const alias = anonAliasParamSchema.safeParse(aliasParam);
      if (!alias.success) throw new AppError('CONVERSATION_NOT_FOUND'); // sai mẫu → 404, không lộ khác biệt
      const r = await withTx(ctx.db, async (tx) => {
        await lockAsOwner(tx, groupId, me);
        const target = await anon.findMemberByAlias(tx, groupId, alias.data);
        if (!target) throw new AppError('CONVERSATION_NOT_FOUND'); // biệt danh không thuộc nhóm (GR-AD-01)
        if (target.userId === me) throw new AppError('ANON_OWNER_MUST_TRANSFER'); // R-AD-26a
        await anon.deleteMember(tx, groupId, target.userId);
        const systemMessageId = await insertSystem(tx, groupId, 'S-AD-03', alias.data);
        return { targetId: target.userId, systemMessageId };
      });
      ctx.log.info('anon_member_removed', { anonGroupId: groupId });
      emitRemoved(r.targetId, groupId, 'removed');
      // Người bị xóa đã không còn trong anon_members → không nhận hai sự kiện dưới
      await emitMessageNew(r.systemMessageId);
      await emitMemberChanged(groupId);
    },

    /**
     * B15 – AD-06: chuyển quyền (R-AD-29a, R-AD-31, R-AD-32). CÙNG một giao dịch: hạ trưởng nhóm cũ TRƯỚC, nâng
     * người nhận SAU (IX-AM3), tin S-AD-04; `leave` = true thì trưởng nhóm cũ rời luôn (S-AD-02). Người nhận không
     * còn là thành viên hoặc là chính mình → 400, rollback, không có gì thay đổi. Lời mời `pending_owner` không gắn
     * với trưởng nhóm cụ thể nên tự thuộc về trưởng nhóm mới (LLD 3.14.9.4).
     * Chỉ người nhận quyền nhận `anon:owner_granted`; những người khác chỉ thấy tin hệ thống (không lộ ai nhận quyền).
     */
    async transferOwner(me: number, groupId: number, input: unknown): Promise<AnonTransferResponse> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const parsed = anonTransferBodySchema.safeParse(input);
      if (!parsed.success) throw new AppError('VALIDATION_ERROR');
      const { alias, leave } = parsed.data;
      const r = await withTx(ctx.db, async (tx) => {
        const owner = await lockAsOwner(tx, groupId, me);
        await anon.demoteOwner(tx, groupId, me);
        const newOwnerId = await anon.promoteByAlias(tx, groupId, alias, me);
        if (newOwnerId === undefined) throw new AppError('ANON_TRANSFER_TARGET_INVALID'); // ném lỗi → rollback
        const systemIds = [await insertSystem(tx, groupId, 'S-AD-04')];
        if (leave) {
          await anon.deleteMember(tx, groupId, me);
          systemIds.push(await insertSystem(tx, groupId, 'S-AD-02', owner.aliasCode));
        }
        return { newOwnerId, systemIds };
      });
      ctx.log.info('anon_owner_transferred', { anonGroupId: groupId, left: leave });
      const granted: AnonOwnerGrantedPayload = { groupId };
      ctx.realtime.emitToUser(r.newOwnerId, 'anon:owner_granted', granted);
      if (leave) emitRemoved(me, groupId, 'left');
      for (const id of r.systemIds) await emitMessageNew(id);
      await emitMemberChanged(groupId);
      return leave ? { left: true } : { left: false, myRole: 'member' };
    },

    /** B16 – AD-06: thành viên thường rời nhóm ngay (R-AD-28); trưởng nhóm → 403, phải chuyển quyền/giải tán (R-AD-33) */
    async leave(me: number, groupId: number): Promise<void> {
      const member = await assertAnonMember(groupId, me);
      if (member.role === 'owner') throw new AppError('ANON_OWNER_MUST_TRANSFER');
      const systemMessageId = await withTx(ctx.db, async (tx) => {
        if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
        const again = await assertAnonMember(groupId, me, tx);
        if (again.role === 'owner') throw new AppError('ANON_OWNER_MUST_TRANSFER'); // vừa nhận quyền
        await anon.deleteMember(tx, groupId, me);
        return insertSystem(tx, groupId, 'S-AD-02', again.aliasCode);
      });
      ctx.log.info('anon_member_left', { anonGroupId: groupId });
      emitRemoved(me, groupId, 'left'); // mọi tab của người rời
      await emitMessageNew(systemMessageId);
      await emitMemberChanged(groupId);
    },

    /**
     * B9 – AD-02: trưởng nhóm mời (`pending_invitee`, 201) hoặc thành viên thường đề xuất (`pending_owner`, 202).
     * Thành viên thường LUÔN nhận cùng một phản hồi 202, kể cả khi không tạo bản ghi (R-AD-06a).
     */
    async invite(me: number, groupId: number, input: unknown): Promise<AnonInviteResult> {
      await assertAnonMember(groupId, me);
      const parsed = anonInviteBodySchema.safeParse(input);
      if (!parsed.success) throw AppError.fromZod(parsed.error);
      const targetId = parsed.data.userId;
      if (!(await users.findById(targetId))) throw new AppError('MEMBER_NOT_FOUND'); // E-GEN-03
      const nowDate = ctx.clock();
      const now = iso(nowDate);
      const expiresAt = plusMs(nowDate, ANON_INVITE_TTL_DAYS * DAY_MS);

      const r = await withTx(ctx.db, async (tx) => {
        if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
        const member = await assertAnonMember(groupId, me, tx);
        await anon.expireStale(tx, groupId, targetId, now); // R-AD-10a
        const conflict = (await anon.findMember(groupId, targetId, tx))
          ? ('ANON_ALREADY_MEMBER' as const)
          : (await anon.hasPending(tx, groupId, targetId, now))
            ? ('ANON_INVITE_PENDING' as const)
            : null;

        if (member.role === 'member') {
          if (conflict) return { kind: 'proposed' as const, ownerId: undefined, pendingCount: 0 }; // R-AD-06a
          await anon.insertInvite(tx, { groupId, inviteeId: targetId, inviterId: me, status: 'pending_owner', now, expiresAt });
          return {
            kind: 'proposed' as const,
            ownerId: await anon.ownerUserId(groupId, tx),
            pendingCount: await anon.countPending(groupId, 'pending_owner', now, tx),
          };
        }

        if (conflict) throw new AppError(conflict); // 409 – chỉ trưởng nhóm gặp (R-AD-06)
        await assertRoomForInvite(tx, groupId, now); // R-AD-09
        const inviteId = await anon.insertInvite(tx, {
          groupId,
          inviteeId: targetId,
          inviterId: me,
          status: 'pending_invitee',
          now,
          expiresAt,
        });
        const group = await anon.findGroup(groupId, tx);
        const forOwner = await anon.inviteForOwner(inviteId, tx);
        return { kind: 'invited' as const, inviteId, groupName: group!.name, forOwner: forOwner! };
      });

      if (r.kind === 'proposed') {
        if (r.ownerId !== undefined) emitInviteNew(r.ownerId, { kind: 'approval', groupId, pendingCount: r.pendingCount });
        return { status: 202, body: { result: 'proposed' } };
      }
      const forMe: AnonInviteForMe = { id: r.inviteId, groupName: r.groupName, expiresAt: r.forOwner.expiresAt };
      emitInviteNew(targetId, { kind: 'invite', invite: forMe });
      return { status: 201, body: { invite: toOwnerInvite(r.forOwner) } };
    },

    /** B10 – lời mời đang chờ, còn hạn của nhóm (R-AD-08, R-AD-08a) – chỉ trưởng nhóm */
    async listGroupInvites(me: number, groupId: number): Promise<ListAnonGroupInvitesResponse> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const rows = await anon.listPendingForOwner(groupId, iso(ctx.clock()));
      return { items: rows.map(toOwnerInvite) };
    },

    /** B11 – duyệt đề xuất: `pending_owner` → `pending_invitee`, hạn mới 7 ngày từ lúc duyệt (R-AD-04, R-AD-10a) */
    async approve(me: number, groupId: number, inviteId: number): Promise<AnonInviteResponse> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const nowDate = ctx.clock();
      const now = iso(nowDate);
      const r = await withTx(ctx.db, async (tx) => {
        if (!(await anon.lockGroup(tx, groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
        assertAnonOwner(await assertAnonMember(groupId, me, tx));
        const inv = await anon.findPendingInGroup(tx, groupId, inviteId, ['pending_owner'], now);
        if (!inv) throw new AppError('CONVERSATION_NOT_FOUND'); // GR-AD-01
        await assertRoomForInvite(tx, groupId, now); // R-AD-09
        const expiresAt = plusMs(nowDate, ANON_INVITE_TTL_DAYS * DAY_MS);
        await anon.setInviteStatus(tx, inviteId, ['pending_owner'], 'pending_invitee', now, expiresAt);
        const group = await anon.findGroup(groupId, tx);
        return { inviteeId: inv.inviteeId, groupName: group!.name, forOwner: (await anon.inviteForOwner(inviteId, tx))! };
      });
      emitInviteNew(r.inviteeId, {
        kind: 'invite',
        invite: { id: inviteId, groupName: r.groupName, expiresAt: r.forOwner.expiresAt },
      });
      return { invite: toOwnerInvite(r.forOwner) };
    },

    /** B12 – từ chối đề xuất: `pending_owner` → `rejected`; người được đề xuất không bao giờ thấy lời mời */
    async reject(me: number, groupId: number, inviteId: number): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const now = iso(ctx.clock());
      await withTx(ctx.db, async (tx) => {
        const inv = await anon.findPendingInGroup(tx, groupId, inviteId, ['pending_owner'], now);
        if (!inv) throw new AppError('CONVERSATION_NOT_FOUND');
        await anon.setInviteStatus(tx, inviteId, ['pending_owner'], 'rejected', now);
      });
    },

    /** B13 – hủy lời mời đang chờ → `cancelled` (R-AD-10) */
    async cancel(me: number, groupId: number, inviteId: number): Promise<void> {
      assertAnonOwner(await assertAnonMember(groupId, me));
      const now = iso(ctx.clock());
      await withTx(ctx.db, async (tx) => {
        const inv = await anon.findPendingInGroup(tx, groupId, inviteId, ['pending_owner', 'pending_invitee'], now);
        if (!inv) throw new AppError('CONVERSATION_NOT_FOUND');
        await anon.setInviteStatus(tx, inviteId, ['pending_owner', 'pending_invitee'], 'cancelled', now);
      });
    },

    /** B17 – lời mời `pending_invitee` còn hạn gửi tới tôi; chỉ có tên nhóm (R-AD-07) */
    async listMyInvites(me: number): Promise<ListMyAnonInvitesResponse> {
      return { items: await anon.listForInvitee(me, iso(ctx.clock())) };
    },

    /**
     * B18 – đồng ý: trong CÙNG một giao dịch kiểm tra hạn, kiểm tra còn chỗ (R-AD-09), cấp biệt danh chưa từng
     * dùng (R-AD-11, R-AD-12), lời mời → `accepted`, tin hệ thống S-AD-01 (R-AD-27). Trả biệt danh (R-AD-12a).
     */
    async accept(me: number, inviteId: number): Promise<AnonJoinedResponse> {
      const nowDate = ctx.clock();
      const now = iso(nowDate);
      const r = await withAliasRetry(() =>
        withTx(ctx.db, async (tx) => {
          const found = await anon.findPendingForInvitee(tx, inviteId, me, now);
          if (!found) throw new AppError('CONVERSATION_NOT_FOUND'); // AP-AD-04, GR-AD-01
          if (!(await anon.lockGroup(tx, found.groupId))) throw new AppError('CONVERSATION_NOT_FOUND');
          const inv = await anon.findPendingForInvitee(tx, inviteId, me, now); // đọc lại sau khi khóa
          if (!inv) throw new AppError('CONVERSATION_NOT_FOUND');
          const groupId = inv.groupId;
          await anon.purgeExpiredInGroup(groupId, now, tx); // lớp (a) của R-AD-19
          const group = (await anon.findGroup(groupId, tx))!;
          const existing = await anon.findMember(groupId, me, tx);
          if (existing) {
            // Không xảy ra với dữ liệu hợp lệ (đã là thành viên thì không có lời mời chờ) – chỉ khép lời mời lại
            await anon.setInviteStatus(tx, inviteId, ['pending_invitee'], 'accepted', now);
            return { groupId, groupName: group.name, aliasCode: existing.aliasCode, systemMessageId: undefined };
          }
          // Lời mời của chính người này đã được tính lúc mời/duyệt → chỉ cần còn chỗ cho 1 thành viên (ERD QA6)
          if ((await anon.countMembers(groupId, tx)) >= ANON_MAX_MEMBERS) throw new AppError('ANON_GROUP_FULL');
          const aliasCode = await joinWithAlias(tx, groupId, me, 'member', now);
          await anon.setInviteStatus(tx, inviteId, ['pending_invitee'], 'accepted', now);
          // R-AD-27: CHỈ có biệt danh, không có tên tài khoản, tên đăng nhập, tên hiển thị
          const systemMessageId = await anon.insertSystemMessage(tx, {
            groupId,
            content: formatMessage('S-AD-01', { 'biệt danh': aliasLabel(aliasFromCode(aliasCode)) }),
            now,
            expiresAt: messageExpiry(nowDate),
          });
          return { groupId, groupName: group.name, aliasCode, systemMessageId };
        }),
      );
      if (r.systemMessageId !== undefined) {
        // Sau COMMIT: mọi thành viên (kể cả người mới) thấy "{biệt danh} đã tham gia nhóm" (AC-FRSAD02-1)
        await emitMessageNew(r.systemMessageId);
        await emitMemberChanged(r.groupId);
      }
      return { groupId: r.groupId, groupName: r.groupName, myAlias: aliasFromCode(r.aliasCode) };
    },

    /** B19 – từ chối lời mời: `pending_invitee` → `declined` (R-AD-05) */
    async decline(me: number, inviteId: number): Promise<void> {
      const now = iso(ctx.clock());
      await withTx(ctx.db, async (tx) => {
        const inv = await anon.findPendingForInvitee(tx, inviteId, me, now);
        if (!inv) throw new AppError('CONVERSATION_NOT_FOUND');
        await anon.setInviteStatus(tx, inviteId, ['pending_invitee'], 'declined', now);
      });
    },
  };
}

export type AnonService = ReturnType<typeof createAnonService>;
