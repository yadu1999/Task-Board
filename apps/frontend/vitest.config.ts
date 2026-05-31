import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
    alias: {
      '@shared': path.resolve(__dirname, '../../packages/shared-types/src'),
      '../../../packages/shared-types/src': path.resolve(
        __dirname,
        '../../packages/shared-types/src'
      ),
    },
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../../packages/shared-types/src'),
    },
  },
});
