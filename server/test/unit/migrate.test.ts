/**
 * T-PG-01 (LLD 3.12): bộ chạy migration – lần đầu tạo đủ 6 bảng, lần hai không làm gì.
 * T-AD-54 (LLD 3.14.7): 002_anon.sql chạy sau 001_init.sql, thêm 5 bảng anon_*, không đổi dữ liệu MVP.
 * Chạy trên CSDL mà bộ test đang dùng: SQLite mặc định, PostgreSQL khi có TEST_DATABASE_URL.
 */
import { copyFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { sql } from 'kysely';
import { isPostgres } from '../../src/storage/dialect';
import { MIGRATIONS_ROOT, runMigrations } from '../../src/storage/migrate';
import { openFreshTestDb, TEST_DB_KIND } from '../helpers/testServer';

const TABLES = ['conversation_members', 'conversations', 'message_read_cursors', 'messages', 'sessions', 'users'];
const ANON_TABLES = ['anon_groups', 'anon_invites', 'anon_members', 'anon_messages', 'anon_used_aliases'];
let cleanup: (() => Promise<void>) | undefined;
afterEach(async () => {
  await cleanup?.();
  cleanup = undefined;
});

describe(`T-PG-01: migration (${TEST_DB_KIND})`, () => {
  it('lần đầu chạy 001_init.sql rồi 002_anon.sql, tạo đủ 6 + 5 bảng; lần hai không chạy lại; dùng đúng loại CSDL', async () => {
    const { opened, drop } = await openFreshTestDb();
    cleanup = async () => {
      await opened.close();
      await drop();
    };
    expect(opened.kind).toBe(TEST_DB_KIND);
    expect(isPostgres(opened.db)).toBe(TEST_DB_KIND === 'postgres');

    expect(await runMigrations(opened)).toEqual(['001_init.sql', '002_anon.sql']);
    expect(await runMigrations(opened)).toEqual([]);

    const tables =
      opened.kind === 'sqlite'
        ? (opened.sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map(
            (r) => r.name,
          )
        : (
            await sql<{ name: string }>`SELECT table_name AS name FROM information_schema.tables
              WHERE table_schema = current_schema()`.execute(opened.db)
          ).rows.map((r) => r.name);
    for (const name of [...TABLES, ...ANON_TABLES, 'schema_migrations']) expect(tables).toContain(name);
  });

  it('T-AD-54: CSDL đã có 001_init.sql và dữ liệu MVP → chạy 002_anon.sql, dữ liệu MVP không đổi; ràng buộc AD hoạt động', async () => {
    const { opened, drop } = await openFreshTestDb();
    cleanup = async () => {
      await opened.close();
      await drop();
    };
    // Chỉ chạy 001 trước (thư mục migration tạm chỉ có 001_init.sql)
    const root = mkdtempSync(join(tmpdir(), 'mig-'));
    for (const kind of ['sqlite', 'postgres']) {
      mkdirSync(join(root, kind));
      copyFileSync(join(MIGRATIONS_ROOT, kind, '001_init.sql'), join(root, kind, '001_init.sql'));
    }
    expect(await runMigrations(opened, root)).toEqual(['001_init.sql']);
    const now = new Date().toISOString();
    await sql`INSERT INTO users (username, password_hash, display_name, display_name_search, created_at, updated_at)
      VALUES ('an.nguyen', 'x', 'An Nguyễn', 'an nguyễn', ${now}, ${now})`.execute(opened.db);
    await sql`INSERT INTO conversations (type, name, created_by, created_at) VALUES ('group', 'Phòng KH', 1, ${now})`.execute(opened.db);
    const before = (await sql<{ n: number }>`SELECT count(*) AS n FROM users`.execute(opened.db)).rows[0]!.n;

    expect(await runMigrations(opened)).toEqual(['002_anon.sql']);
    expect(await runMigrations(opened)).toEqual([]);
    expect(Number((await sql<{ n: number }>`SELECT count(*) AS n FROM users`.execute(opened.db)).rows[0]!.n)).toBe(Number(before));
    expect((await sql<{ name: string }>`SELECT name FROM conversations`.execute(opened.db)).rows).toEqual([{ name: 'Phòng KH' }]);

    // Ràng buộc: tên nhóm rỗng bị từ chối; biệt danh phải có trong danh sách đã dùng; xóa nhóm xóa theo (CASCADE)
    await expect(sql`INSERT INTO anon_groups (name, created_by, created_at) VALUES ('   ', 1, ${now})`.execute(opened.db)).rejects.toThrow();
    // Lấy id thật: trên PostgreSQL lệnh INSERT bị từ chối ở trên vẫn tiêu một giá trị IDENTITY
    const gid = (
      await sql<{ id: number }>`INSERT INTO anon_groups (name, created_by, created_at) VALUES ('Nhóm', 1, ${now}) RETURNING id`.execute(
        opened.db,
      )
    ).rows[0]!.id;
    await expect(
      sql`INSERT INTO anon_members (group_id, user_id, role, alias_code, joined_at) VALUES (${gid}, 1, 'owner', 'xoai', ${now})`.execute(opened.db),
    ).rejects.toThrow();
    await sql`INSERT INTO anon_used_aliases (group_id, alias_code) VALUES (${gid}, 'xoai')`.execute(opened.db);
    await sql`INSERT INTO anon_members (group_id, user_id, role, alias_code, joined_at) VALUES (${gid}, 1, 'owner', 'xoai', ${now})`.execute(opened.db);
    const later = new Date(Date.now() + 1000).toISOString();
    await sql`INSERT INTO anon_messages (group_id, type, content, created_at, expires_at) VALUES (${gid}, 'system', 'x', ${now}, ${later})`.execute(opened.db);
    await expect(
      sql`INSERT INTO anon_messages (group_id, type, content, created_at, expires_at) VALUES (${gid}, 'text', 'x', ${now}, ${later})`.execute(opened.db),
    ).rejects.toThrow();
    await sql`DELETE FROM anon_groups WHERE id = ${gid}`.execute(opened.db);
    for (const table of ['anon_members', 'anon_used_aliases', 'anon_messages']) {
      const n = (await sql<{ n: number }>`SELECT count(*) AS n FROM ${sql.table(table)}`.execute(opened.db)).rows[0]!.n;
      expect(Number(n), table).toBe(0);
    }
  });
});
