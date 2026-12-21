/**
 * Một kết nối Socket.IO cho toàn ứng dụng, CHỈ WebSocket, đường dẫn /api/socket.io (LLD 3.5.1; HLD ADR-03).
 * Trên Vercel kết nối bị đóng khi function chạm thời hạn; Socket.IO tự nối lại và các màn hình tải bù (UC-18).
 */
import { io, type Socket } from 'socket.io-client';
import { SOCKET_PATH } from '@chat/shared';

export function createSocket(): Socket {
  return io({
    path: SOCKET_PATH,
    transports: ['websocket'],
    withCredentials: true,
    reconnectionDelayMax: 30000,
    autoConnect: false,
  });
}
