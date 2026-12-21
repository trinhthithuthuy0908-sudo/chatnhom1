/**
 * Điểm vào Vercel Function (LLD 3.11.2). Mọi đường dẫn /api/* – gồm kênh realtime /api/socket.io – được
 * vercel.json chuyển tới đây. Mã thật nằm ở server/src/vercel.ts, được gộp thành server/dist/vercel.mjs
 * ở bước build (`npm run vercel-build`), vì Vercel không tự chạy được mã TypeScript của các gói trong repo.
 */
export { default } from '../server/dist/vercel.mjs';
