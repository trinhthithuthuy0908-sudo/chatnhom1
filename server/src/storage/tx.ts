/**
 * withTx(fn) – giao dịch ghi (LLD 3.2 tx.ts; 3.10.2 D-03).
 * - SQLite: `BEGIN IMMEDIATE` giữ khóa ghi ngay từ đầu, nên hai yêu cầu đến cùng lúc không đọc-rồi-ghi chồng
 *   lên nhau (LLD 3.7.1, 3.7.2).
 * - PostgreSQL: `BEGIN` (READ COMMITTED); chỗ cần tuần tự hóa thì khóa dòng (`FOR UPDATE`/`FOR SHARE`, D-04, D-05).
 * Kysely giữ một kết nối duy nhất trong suốt `fn` (db.connection()).
 */
import { sql } from 'kysely';
import type { Db } from './db';
import { isPostgres } from './dialect';

export async function withTx<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T> {
  const begin = isPostgres(db) ? sql`BEGIN` : sql`BEGIN IMMEDIATE`;
  return db.connection().execute(async (conn) => {
    await begin.execute(conn);
    try {
      const result = await fn(conn);
      await sql`COMMIT`.execute(conn);
      return result;
    } catch (err) {
      await sql`ROLLBACK`.execute(conn);
      throw err;
    }
  });
}
