import angular from '@analogjs/vite-plugin-angular';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [angular({ tsconfig: resolve(import.meta.dirname, 'tsconfig.vitest.json') })],
  test: {
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts'],
    environment: 'jsdom',
    globals: true,
    coverage: { reportsDirectory: './.vitest/coverage' },
  },
});
