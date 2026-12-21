/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Chế độ phát triển: Vite (cổng 5173) chuyển tiếp API và kênh realtime sang máy chủ (cổng 3000),
// nên trình duyệt chỉ thấy một địa chỉ (HLD 3.10.1).
const API_TARGET = process.env.API_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // ws: true – gồm cả kênh realtime /api/socket.io (LLD 3.5.1)
      '/api': { target: API_TARGET, ws: true },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.{ts,tsx}'],
    setupFiles: ['test/setup.ts'],
  },
});
