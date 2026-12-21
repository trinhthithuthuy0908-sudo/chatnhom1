import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    // argon2id thật (không hạ tham số) nên một số test cần thêm thời gian
    testTimeout: 20000,
    hookTimeout: 20000,
  },
});
