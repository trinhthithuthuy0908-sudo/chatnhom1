-- 001_init.sql (PostgreSQL) – theo docs/09-detailed-design.md mục 3.10.1 (kiểu dữ liệu theo ERD mục 3.4).
-- Dùng trên Vercel (HLD ADR-01 bản 0.3). Bản SQLite tương ứng: migrations/sqlite/001_init.sql.
-- Mọi thay đổi cấu trúc phải sửa CẢ HAI bộ migration và cập nhật 06-erd.md (HLD G-08).

CREATE TABLE users (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username            VARCHAR(30)  NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9._]{3,30}$'),
  password_hash       VARCHAR(255) NOT NULL,
  display_name        VARCHAR(50)  NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 50),
  display_name_search VARCHAR(50)  NOT NULL,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id          UUID        PRIMARY KEY,
  user_id     BIGINT      NOT NULL REFERENCES users(id),
  token_hash  CHAR(64)    NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  CHECK (expires_at > created_at)
);
CREATE INDEX ix_s2_sessions_user ON sessions(user_id);

CREATE TABLE conversations (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  type                VARCHAR(10)  NOT NULL CHECK (type IN ('direct','group')),
  name                VARCHAR(100),
  direct_user_low_id  BIGINT REFERENCES users(id),
  direct_user_high_id BIGINT REFERENCES users(id),
  created_by          BIGINT NOT NULL REFERENCES users(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_id     BIGINT,              -- khóa ngoại thêm ở cuối tệp
  last_message_at     TIMESTAMPTZ,
  UNIQUE (direct_user_low_id, direct_user_high_id),
  CHECK (
    (type = 'direct' AND name IS NULL
       AND direct_user_low_id IS NOT NULL AND direct_user_high_id IS NOT NULL
       AND direct_user_low_id < direct_user_high_id)
    OR
    (type = 'group' AND name IS NOT NULL AND char_length(btrim(name)) BETWEEN 1 AND 100
       AND direct_user_low_id IS NULL AND direct_user_high_id IS NULL)
  )
);

CREATE TABLE conversation_members (
  conversation_id BIGINT      NOT NULL REFERENCES conversations(id),
  user_id         BIGINT      NOT NULL REFERENCES users(id),
  role            VARCHAR(10) NOT NULL CHECK (role IN ('owner','member')),
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX ix_cm2_members_user ON conversation_members(user_id);
CREATE UNIQUE INDEX ix_cm3_one_owner ON conversation_members(conversation_id) WHERE role = 'owner';

CREATE TABLE messages (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id  BIGINT      NOT NULL REFERENCES conversations(id),
  sender_id        BIGINT      REFERENCES users(id),
  type             VARCHAR(10) NOT NULL CHECK (type IN ('text','system')),
  content          TEXT        NOT NULL,
  system_event     VARCHAR(20) CHECK (system_event IN ('member_added','member_removed','member_left','group_renamed')),
  system_actor_id  BIGINT      REFERENCES users(id),
  system_target_id BIGINT      REFERENCES users(id),
  client_msg_id    UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (type = 'text' AND sender_id IS NOT NULL AND system_event IS NULL
       AND char_length(content) BETWEEN 1 AND 5000)
    OR
    (type = 'system' AND sender_id IS NULL AND system_event IS NOT NULL)
  ),
  UNIQUE (sender_id, client_msg_id)
);
CREATE INDEX ix_m1_messages_conv_id ON messages(conversation_id, id DESC);

ALTER TABLE conversations
  ADD CONSTRAINT fk_conversations_last_message FOREIGN KEY (last_message_id) REFERENCES messages(id);

CREATE TABLE message_read_cursors (
  conversation_id      BIGINT      NOT NULL,
  user_id              BIGINT      NOT NULL,
  last_read_message_id BIGINT      NOT NULL DEFAULT 0,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id),
  FOREIGN KEY (conversation_id, user_id)
    REFERENCES conversation_members(conversation_id, user_id) ON DELETE CASCADE
);
