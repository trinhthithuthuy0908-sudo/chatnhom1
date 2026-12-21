/**
 * Khởi động local (LLD 3.2): đọc .env → dựng máy chủ (server.ts) → chạy migration → listen → bật bộ hẹn giờ
 * dọn tin nhóm ẩn danh hết hạn (R-AD-19b; HLD ADR-06). Bộ hẹn giờ CHỈ bật ở đây, không có trên Vercel và trong test.
 * Trên Vercel không dùng tệp này: điểm vào là api/index.ts (LLD 3.11.2).
 */
import { join } from 'node:path';
import { describeDatabase, loadConfig, ROOT_DIR, type Config } from './config';
import { createLogger } from './logging';
import { startAnonPurgeTimer } from './modules/anon/purge';
import { createChatServer } from './server';
import { runMigrations } from './storage/migrate';

let config: Config;
try {
  config = loadConfig();
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}

const log = createLogger(config.logLevel);
const clientDistDir = config.nodeEnv === 'production' ? join(ROOT_DIR, 'client', 'dist') : undefined;
const server = await createChatServer(config, { log, clientDistDir });
const applied = await runMigrations(server.opened);
if (applied.length) log.info('migrations_applied', { files: applied.join(',') });

let stopAnonPurge = () => {};
server.httpServer.listen(config.port, () => {
  stopAnonPurge = startAnonPurgeTimer(server.ctx);
  log.info('server_started', {
    port: config.port,
    env: config.nodeEnv,
    database: describeDatabase(config.database),
    redisAdapter: Boolean(config.redisUrl),
    allowedOrigin: config.allowedOrigin,
    servesClient: Boolean(clientDistDir),
  });
});

async function shutdown(signal: string) {
  log.info('server_stopping', { signal });
  stopAnonPurge();
  await server.close();
  process.exit(0);
}
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
