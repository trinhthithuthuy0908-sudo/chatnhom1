-- 001_init.sql – theo docs/09-detailed-design.md mục 3.10 (ERD mục 3.4, ánh xạ SQLite theo HLD 3.7.3).
-- Khác bản LLD đúng một điểm: bỏ dòng "PRAGMA foreign_keys = ON;" ở đầu, vì migration chạy trong
-- giao dịch, nơi lệnh PRAGMA này không có tác dụng. db.ts bật khóa ngoại mỗi khi mở kết nối.
-- Tạo đủ 6 bảng của ERD. VS-1 chỉ dùng users và sessions; các bảng còn lại phục vụ VS-2 trở đi.

CREATE TABLE users (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  username            TEXT    NOT NULL UNIQUE
                      CHECK (length(username) BETWEEN 3 AND 30 AND username NOT GLOB '*[^a-z0-9._]*'),
  password_hash       TEXT    NOT NULL,
  display_name        TEXT    NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 50),
  display_name_search TEXT    NOT NULL,
  created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sessions (
  id          TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id),
  token_hash  TEXT NOT NULL UNIQUE CHECK (length(token_hash) = 64),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at  TEXT NOT NULL,
  revoked_at  TEXT,
  CHECK (expires_at > created_at)
);
CREATE INDEX ix_s2_sessions_user ON sessions(user_id);

CREATE TABLE conversations (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  type                TEXT NOT NULL CHECK (type IN ('direct','group')),
  name                TEXT,
  direct_user_low_id  INTEGER REFERENCES users(id),
  direct_user_high_id INTEGER REFERENCES users(id),
  created_by          INTEGER NOT NULL REFERENCES users(id),
  created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_message_id     INTEGER REFERENCES messages(id),
  last_message_at     TEXT,
  UNIQUE (direct_user_low_id, direct_user_high_id),
  CHECK (
    (type = 'direct' AND name IS NULL
       AND direct_user_low_id IS NOT NULL AND direct_user_high_id IS NOT NULL
       AND direct_user_low_id < direct_user_high_id)
    OR
    (type = 'group' AND name IS NOT NULL AND length(trim(name)) BETWEEN 1 AND 100
       AND direct_user_low_id IS NULL AND direct_user_high_id IS NULL)
  )
);

CREATE TABLE conversation_members (
  conversation_id INTEGER NOT NULL REFERENCES conversations(id),
  user_id         INTEGER NOT NULL REFERENCES users(id),
  role            TEXT    NOT NULL CHECK (role IN ('owner','member')),
  joined_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX ix_cm2_members_user ON conversation_members(user_id);
CREATE UNIQUE INDEX ix_cm3_one_owner ON conversation_members(conversation_id) WHERE role = 'owner';

CREATE TABLE messages (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id  INTEGER NOT NULL REFERENCES conversations(id),
  sender_id        INTEGER REFERENCES users(id),
  type             TEXT    NOT NULL CHECK (type IN ('text','system')),
  content          TEXT    NOT NULL,
  system_event     TEXT    CHECK (system_event IN ('member_added','member_removed','member_left','group_renamed')),
  system_actor_id  INTEGER REFERENCES users(id),
  system_target_id INTEGER REFERENCES users(id),
  client_msg_id    TEXT,
  created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND system_event IS NULL
       AND length(content) BETWEEN 1 AND 5000)
    OR
    (type = 'system' AND sender_id IS NULL AND system_event IS NOT NULL)
  ),
  UNIQUE (sender_id, client_msg_id)
);
CREATE INDEX ix_m1_messages_conv_id ON messages(conversation_id, id DESC);

CREATE TABLE message_read_cursors (
  conversation_id      INTEGER NOT NULL,
  user_id              INTEGER NOT NULL,
  last_read_message_id INTEGER NOT NULL DEFAULT 0,
  updated_at           TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (conversation_id, user_id),
  FOREIGN KEY (conversation_id, user_id)
    REFERENCES conversation_members(conversation_id, user_id) ON DELETE CASCADE
);
