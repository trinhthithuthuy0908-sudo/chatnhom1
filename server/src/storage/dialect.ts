/**
 * Câu lệnh khác nhau giữa SQLite và PostgreSQL (LLD 3.10.2). Chỉ dùng trong storage/ (HLD G-01).
 */
import { PostgresAdapter, sql, type Kysely, type RawBuilder } from 'kysely';

/** true khi `db` (hoặc giao dịch/kết nối lấy từ nó) đang chạy trên PostgreSQL */
export function isPostgres(db: Kysely<any>): boolean {
  return db.getExecutor().adapter instanceof PostgresAdapter;
}

/** D-07: lớn nhất của hai giá trị – SQLite `max(a, b)`, PostgreSQL `GREATEST(a, b)` */
export function greatest<T>(db: Kysely<any>, a: RawBuilder<T>, b: RawBuilder<T> | T): RawBuilder<T> {
  return isPostgres(db) ? sql<T>`GREATEST(${a}, ${b})` : sql<T>`max(${a}, ${b})`;
}

/** D-05: khóa dòng thành viên trong lúc ghi tin (ERD Q2) – chỉ PostgreSQL; SQLite chỉ có một giao dịch ghi */
export function forShare(db: Kysely<any>): RawBuilder<unknown> {
  return isPostgres(db) ? sql`FOR SHARE` : sql``;
}

/** D-02: vi phạm UNIQUE hoặc khóa chính – SQLite `SQLITE_CONSTRAINT_*`, PostgreSQL `23505` */
export function isUniqueViolation(err: unknown): boolean {
  const code = typeof err === 'object' && err !== null ? (err as { code?: string }).code : undefined;
  return code === 'SQLITE_CONSTRAINT_UNIQUE' || code === 'SQLITE_CONSTRAINT_PRIMARYKEY' || code === '23505';
}
