/** Tên phòng Socket.IO (HLD ADR-03). Không có phòng theo hội thoại. */
export const userRoom = (userId: number): string => `user:${userId}`;
export const sessionRoom = (sessionId: string): string => `session:${sessionId}`;
