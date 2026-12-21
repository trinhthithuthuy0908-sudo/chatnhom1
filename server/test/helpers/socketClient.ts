/** Kết nối Socket.IO trong test: chỉ WebSocket, gửi kèm cookie và Origin như trình duyệt. */
import { io, type Socket } from 'socket.io-client';
import { SOCKET_PATH } from '@chat/shared';
import { TEST_ORIGIN } from './testServer';

export type ConnectResult = { socket: Socket } | { error: Error & { data?: { code?: string } } };

export function connectSocket(
  url: string,
  opts: { cookie?: string; origin?: string; transports?: ('websocket' | 'polling')[]; path?: string } = {},
): Promise<ConnectResult> {
  const headers: Record<string, string> = { origin: opts.origin ?? TEST_ORIGIN };
  if (opts.cookie) headers.cookie = opts.cookie;
  const socket = io(url, {
    path: opts.path ?? SOCKET_PATH,
    transports: opts.transports ?? ['websocket'],
    extraHeaders: headers,
    reconnection: false,
    forceNew: true,
    timeout: 3000,
  });
  return new Promise((resolve) => {
    socket.once('connect', () => resolve({ socket }));
    socket.once('connect_error', (error) => {
      socket.close();
      resolve({ error });
    });
  });
}

/** Chờ một sự kiện, quá thời gian thì báo lỗi */
export function waitFor<T = unknown>(socket: Socket, event: string, ms = 4000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Hết thời gian chờ sự kiện ${event}`)), ms);
    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

/** Gửi sự kiện và chờ ack (message:send) */
export function emitWithAck<T = unknown>(socket: Socket, event: string, payload: unknown, ms = 4000): Promise<T> {
  return socket.timeout(ms).emitWithAck(event, payload) as Promise<T>;
}

/** Ghi lại mọi lần nhận một sự kiện, để kiểm tra "không nhận được gì" hoặc đếm số lần nhận */
export function collect<T = unknown>(socket: Socket, event: string): T[] {
  const got: T[] = [];
  socket.on(event, (p: T) => got.push(p));
  return got;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Kết nối bắt buộc thành công (ném lỗi nếu bị từ chối) */
export async function connectOrThrow(url: string, cookie: string): Promise<Socket> {
  const r = await connectSocket(url, { cookie });
  if ('error' in r) throw new Error(`Không kết nối được: ${r.error.message}`);
  return r.socket;
}
