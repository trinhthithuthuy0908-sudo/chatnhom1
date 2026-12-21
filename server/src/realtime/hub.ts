/** Cầu nối để REST (ví dụ đăng xuất) ra lệnh cho kênh realtime mà không phụ thuộc Socket.IO trực tiếp. */
import type { SessionEndedPayload } from '@chat/shared';

export interface RealtimeHub {
  /** Gửi `session:ended` tới phòng session:<id> rồi ngắt mọi kết nối của phiên đó (LLD A3). */
  endSession(sessionId: string, reason: SessionEndedPayload['reason']): void;
  /** Gửi sự kiện tới mọi kết nối của một người dùng (phòng user:<id>) – LLD 3.5.2. */
  emitToUser(userId: number, event: string, payload: unknown): void;
}

/** Giữ chỗ: máy chủ HTTP được tạo trước, Socket.IO gắn vào sau (index.ts). */
export class RealtimeHolder implements RealtimeHub {
  private impl: RealtimeHub | undefined;
  attach(impl: RealtimeHub): void {
    this.impl = impl;
  }
  endSession(sessionId: string, reason: SessionEndedPayload['reason']): void {
    this.impl?.endSession(sessionId, reason);
  }
  emitToUser(userId: number, event: string, payload: unknown): void {
    this.impl?.emitToUser(userId, event, payload);
  }
}
