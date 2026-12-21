/**
 * Socket.IO Redis adapter – CHỈ bật khi có REDIS_URL (HLD ADR-03 (6); LLD 3.5.1).
 * Trên Vercel, các kết nối WebSocket nằm ở nhiều instance; adapter chuyển lệnh phát tới phòng
 * (`io.to(room).emit`) và lệnh ngắt kết nối (`disconnectSockets`) tới mọi instance qua pub/sub của Redis.
 * Redis không giữ dữ liệu nghiệp vụ nào. Không ghi chuỗi kết nối vào nhật ký (HLD G-06).
 */
import { createAdapter } from '@socket.io/redis-adapter';
import { Redis } from 'ioredis';
import type { Server } from 'socket.io';
import type { Logger } from '../logging';

export async function attachRedisAdapter(io: Server, url: string, log: Logger): Promise<() => Promise<void>> {
  const pub = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 2 });
  const sub = pub.duplicate();
  const onError = (role: string) => (err: Error) => log.error('redis_error', { role, error: err.name });
  pub.on('error', onError('pub'));
  sub.on('error', onError('sub'));
  try {
    await Promise.all([pub.connect(), sub.connect()]);
  } catch (err) {
    // Không dừng máy chủ: tin vẫn được lưu; chỉ việc phát giữa các instance bị ảnh hưởng (LLD 3.5.1)
    log.error('redis_adapter_disabled', { error: err instanceof Error ? err.name : 'unknown' });
    pub.disconnect();
    sub.disconnect();
    return async () => {};
  }
  io.adapter(createAdapter(pub, sub));
  log.info('redis_adapter_enabled', {});
  return async () => {
    await Promise.allSettled([pub.quit(), sub.quit()]);
  };
}
