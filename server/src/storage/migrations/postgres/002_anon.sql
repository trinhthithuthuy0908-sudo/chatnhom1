-- 002_anon.sql (PostgreSQL) – AD Nhóm chat ẩn danh (LLD 3.14.7; ERD 3.11). Không sửa 001_init.sql.
-- Bản SQLite tương ứng: migrations/sqlite/002_anon.sql (cùng bảng, cột, khóa, index – HLD G-08).
-- Thời gian do ứng dụng ghi theo ctx.clock (không có DEFAULT – ERD 3.11.4).
-- Mọi khóa ngoại tới anon_groups dùng ON DELETE CASCADE: giải tán = xóa một dòng anon_groups (R-AD-29b).

CREATE TABLE anon_groups (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(100) NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  created_by  BIGINT       NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ  NOT NULL
);

CREATE TABLE anon_used_aliases (
  group_id    BIGINT      NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  alias_code  VARCHAR(40) NOT NULL CHECK (char_length(alias_code) BETWEEN 1 AND 40),
  PRIMARY KEY (group_id, alias_code)
);

CREATE TABLE anon_members (
  group_id    BIGINT      NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  user_id     BIGINT      NOT NULL REFERENCES users(id),
  role        VARCHAR(10) NOT NULL CHECK (role IN ('owner','member')),
  alias_code  VARCHAR(40) NOT NULL,
  joined_at   TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (group_id, user_id),
  UNIQUE (group_id, alias_code),
  FOREIGN KEY (group_id, alias_code)
    REFERENCES anon_used_aliases(group_id, alias_code) ON DELETE CASCADE
);
CREATE INDEX ix_am2_anon_members_user ON anon_members(user_id);
CREATE UNIQUE INDEX ix_am3_anon_one_owner ON anon_members(group_id) WHERE role = 'owner';

CREATE TABLE anon_invites (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id    BIGINT      NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  invitee_id  BIGINT      NOT NULL REFERENCES users(id),
  inviter_id  BIGINT      NOT NULL REFERENCES users(id),
  status      VARCHAR(20) NOT NULL CHECK (status IN ('pending_owner','pending_invitee','accepted',
                                                     'declined','rejected','cancelled','expired')),
  created_at  TIMESTAMPTZ NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  decided_at  TIMESTAMPTZ,
  CHECK (expires_at > created_at)
);
CREATE UNIQUE INDEX ix_ai1_anon_invite_pending ON anon_invites(group_id, invitee_id)
  WHERE status IN ('pending_owner','pending_invitee');
CREATE INDEX ix_ai2_anon_invites_invitee ON anon_invites(invitee_id, status);
CREATE INDEX ix_ai3_anon_invites_group ON anon_invites(group_id, status);

CREATE TABLE anon_messages (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id           BIGINT      NOT NULL REFERENCES anon_groups(id) ON DELETE CASCADE,
  sender_id          BIGINT      REFERENCES users(id),
  sender_alias_code  VARCHAR(40),
  type               VARCHAR(10) NOT NULL CHECK (type IN ('text','system')),
  content            TEXT        NOT NULL,
  client_msg_id      VARCHAR(64),
  created_at         TIMESTAMPTZ NOT NULL,
  expires_at         TIMESTAMPTZ NOT NULL,
  CHECK (expires_at > created_at),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND sender_alias_code IS NOT NULL
       AND client_msg_id IS NOT NULL AND char_length(content) BETWEEN 1 AND 2000)
    OR
    (type = 'system' AND sender_id IS NULL AND sender_alias_code IS NULL
       AND client_msg_id IS NULL AND char_length(content) BETWEEN 1 AND 200)
  ),
  UNIQUE (group_id, sender_id, client_msg_id)
);
CREATE INDEX ix_anm1_anon_messages_group_id ON anon_messages(group_id, id);
CREATE INDEX ix_anm2_anon_messages_expires ON anon_messages(expires_at);
