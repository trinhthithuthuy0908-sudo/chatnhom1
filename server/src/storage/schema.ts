/** Kiểu bảng cho Kysely (snake_case như CSDL). Khai báo các bảng VS-1 đến VS-3 và 5 bảng anon_* của AD (002_anon.sql). */
import type { Generated } from 'kysely';

export interface UsersTable {
  id: Generated<number>;
  username: string;
  password_hash: string;
  display_name: string;
  display_name_search: string;
  created_at: string;
  updated_at: string;
}

export interface SessionsTable {
  id: string;
  user_id: number;
  token_hash: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface ConversationsTable {
  id: Generated<number>;
  type: 'direct' | 'group';
  name: string | null;
  direct_user_low_id: number | null;
  direct_user_high_id: number | null;
  created_by: number;
  created_at: string;
  last_message_id: number | null;
  last_message_at: string | null;
}

export interface ConversationMembersTable {
  conversation_id: number;
  user_id: number;
  role: 'owner' | 'member';
  joined_at: string;
}

export interface MessagesTable {
  id: Generated<number>;
  conversation_id: number;
  sender_id: number | null;
  type: 'text' | 'system';
  content: string;
  system_event: 'member_added' | 'member_removed' | 'member_left' | 'group_renamed' | null;
  system_actor_id: number | null;
  system_target_id: number | null;
  client_msg_id: string | null;
  created_at: string;
}

export interface MessageReadCursorsTable {
  conversation_id: number;
  user_id: number;
  last_read_message_id: Generated<number>;
  updated_at: string;
}

// ---------- AD – Nhóm chat ẩn danh (ERD 3.11; LLD 3.14.7) ----------

export interface AnonGroupsTable {
  id: Generated<number>;
  name: string;
  /** Người tạo – KHÔNG bao giờ trả ra API */
  created_by: number;
  created_at: string;
}

export interface AnonUsedAliasesTable {
  group_id: number;
  alias_code: string;
}

export interface AnonMembersTable {
  group_id: number;
  user_id: number;
  role: 'owner' | 'member';
  alias_code: string;
  joined_at: string;
}

export interface AnonInvitesTable {
  id: Generated<number>;
  group_id: number;
  invitee_id: number;
  /** Người mời hoặc đề xuất – KHÔNG bao giờ trả ra API (R-AD-07, R-AD-08a) */
  inviter_id: number;
  status: 'pending_owner' | 'pending_invitee' | 'accepted' | 'declined' | 'rejected' | 'cancelled' | 'expired';
  created_at: string;
  expires_at: string;
  decided_at: string | null;
}

export interface AnonMessagesTable {
  id: Generated<number>;
  group_id: number;
  /** Chỉ dùng cho cờ "của tôi", chống trùng, giới hạn tốc độ (R-AD-15) – KHÔNG trả ra API */
  sender_id: number | null;
  sender_alias_code: string | null;
  type: 'text' | 'system';
  content: string;
  client_msg_id: string | null;
  created_at: string;
  expires_at: string;
}

export interface Database {
  users: UsersTable;
  sessions: SessionsTable;
  conversations: ConversationsTable;
  conversation_members: ConversationMembersTable;
  messages: MessagesTable;
  message_read_cursors: MessageReadCursorsTable;
  anon_groups: AnonGroupsTable;
  anon_used_aliases: AnonUsedAliasesTable;
  anon_members: AnonMembersTable;
  anon_invites: AnonInvitesTable;
  anon_messages: AnonMessagesTable;
}
