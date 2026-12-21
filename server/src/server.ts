/**
 * Dựng máy chủ (LLD 3.11.2): CSDL → context → Express app → http.Server → Socket.IO (+ Redis adapter nếu có).
 * Dùng chung cho chạy local (`index.ts`, có listen) và Vercel Function (`api/index.ts`, KHÔNG listen).
 * Không chạy migration ở đây: local do index.ts gọi; Vercel chạy ở bước build (LLD 3.10.3).
 */
import { createServer, type Server as HttpServer } from 'node:http';
import type { Server as IoServer } from 'socket.io';
import { createApp } from './app';
import type { Config } from './config';
import { createContext, type AppContext } from './context';
import { createLogger, type Logger } from './logging';
import { attachRedisAdapter } from './realtime/adapter';
import { RealtimeHolder } from './realtime/hub';
import { createRealtime } from './realtime/io';
import { openDatabase, type OpenedDb } from './storage/db';

export type ChatServer = {
  httpServer: HttpServer;
  io: IoServer;
  ctx: AppContext;
  opened: OpenedDb;
  /** Đóng Socket.IO (kèm máy chủ HTTP), Redis rồi CSDL */
  close: () => Promise<void>;
};

export async function createChatServer(
  config: Config,
  opts: { log?: Logger; clock?: () => Date; opened?: OpenedDb; clientDistDir?: string } = {},
): Promise<ChatServer> {
  const log = opts.log ?? createLogger(config.logLevel);
  // R-AD-17: production luôn dùng 900 giây; không ghi giá trị đã khai báo (LLD 3.14.2)
  if (config.anonTtlOverrideIgnored) log.warn('anon_ttl_override_ignored');
  const opened = opts.opened ?? openDatabase(config.database);
  const realtime = new RealtimeHolder();
  const ctx = createContext({ config, db: opened.db, log, clock: opts.clock ?? (() => new Date()), realtime });
  const { app, auth, chat, anon } = createApp(ctx, { clientDistDir: opts.clientDistDir });
  const httpServer = createServer(app);
  const rt = createRealtime(httpServer, ctx, auth, chat, anon);
  realtime.attach(rt);
  const closeRedis = config.redisUrl ? await attachRedisAdapter(rt.io, config.redisUrl, log) : async () => {};
  return {
    httpServer,
    io: rt.io,
    ctx,
    opened,
    close: async () => {
      await rt.close(); // đóng luôn máy chủ HTTP
      await closeRedis();
      await opened.close();
    },
  };
}
