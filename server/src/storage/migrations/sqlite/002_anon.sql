-- 002_anon.sql (SQLite) – AD Nhóm chat ẩn danh (LLD 3.14.7; ERD 3.11). Không sửa 001_init.sql.
-- Bản PostgreSQL tương ứng: migrations/postgres/002_anon.sql (cùng bảng, cột, khóa, index – HLD G-08).
-- Thời gian do ứng dụng ghi theo ctx.clock (không có DEFAULT – ERD 3.11.4), dạng ISO-8601 UTC đủ mili giây.
-- Mọi khóa ngoại tới anon_groups dùng ON DELETE CASCADE: giải tán = xóa một dòng anon_groups (R-AD-29b).

CREATE TABLE anon_groups (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  created_by  INTEGER NOT NULL REFERENCES users(id),
  created_at  TEXT    NOT NULL
);

CREATE TABLE anon_used_aliases (
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  alias_code  TEXT    NOT NULL CHECK (length(alias_code) BETWEEN 1 AND 40),
  PRIMARY KEY (group_id, alias_code)
);

CREATE TABLE anon_members (
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  role        TEXT    NOT NULL CHECK (role IN ('owner','member')),
  alias_code  TEXT    NOT NULL,
  joined_at   TEXT    NOT NULL,
  PRIMARY KEY (group_id, user_id),
  UNIQUE (group_id, alias_code),
  FOREIGN KEY (group_id, alias_code)
    REFERENCES anon_used_aliases(group_id, alias_code) ON DELETE CASCADE
);
CREATE INDEX ix_am2_anon_members_user ON anon_members(user_id);
CREATE UNIQUE INDEX ix_am3_anon_one_owner ON anon_members(group_id) WHERE role = 'owner';

CREATE TABLE anon_invites (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id    INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  invitee_id  INTEGER NOT NULL REFERENCES users(id),
  inviter_id  INTEGER NOT NULL REFERENCES users(id),
  status      TEXT    NOT NULL CHECK (status IN ('pending_owner','pending_invitee','accepted',
                                                 'declined','rejected','cancelled','expired')),
  created_at  TEXT    NOT NULL,
  expires_at  TEXT    NOT NULL,
  decided_at  TEXT,
  CHECK (expires_at > created_at)
);
CREATE UNIQUE INDEX ix_ai1_anon_invite_pending ON anon_invites(group_id, invitee_id)
  WHERE status IN ('pending_owner','pending_invitee');
CREATE INDEX ix_ai2_anon_invites_invitee ON anon_invites(invitee_id, status);
CREATE INDEX ix_ai3_anon_invites_group ON anon_invites(group_id, status);

CREATE TABLE anon_messages (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id           INTEGER NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  sender_id          INTEGER REFERENCES users(id),
  sender_alias_code  TEXT,
  type               TEXT    NOT NULL CHECK (type IN ('text','system')),
  content            TEXT    NOT NULL,
  client_msg_id      TEXT,
  created_at         TEXT    NOT NULL,
  expires_at         TEXT    NOT NULL,
  CHECK (expires_at > created_at),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND sender_alias_code IS NOT NULL
       AND client_msg_id IS NOT NULL AND length(content) BETWEEN 1 AND 2000)
    OR
    (type = 'system' AND sender_id IS NULL AND sender_alias_code IS NULL
       AND client_msg_id IS NULL AND length(content) BETWEEN 1 AND 200)
  ),
  UNIQUE (group_id, sender_id, client_msg_id)
);
CREATE INDEX ix_anm1_anon_messages_group_id ON anon_messages(group_id, id);
CREATE INDEX ix_anm2_anon_messages_expires ON anon_messages(expires_at);
