/**
 * Mã của Vercel Function (LLD 3.11.2; HLD ADR-04, ADR-05) – được scripts/build-vercel-function.mjs gộp thành
 * server/dist/vercel.mjs; api/index.js chỉ xuất lại tệp đó.
 * Xuất http.Server (Express + Socket.IO + Redis adapter), KHÔNG gọi listen – Vercel tự chuyển yêu cầu vào.
 * Không chạy migration ở đây: migration chạy ở bước build của bản production (LLD 3.10.3).
 */
import { loadConfig } from './config';
import { createChatServer } from './server';

const server = await createChatServer(loadConfig());

export default server.httpServer;
