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
    coverage: {
      reportsDirectory: './.vitest/coverage',
      include: ['src/app/**/*.ts'],
      exclude: ['**/*.spec.ts', '**/*.scss', 'src/app/shared/util/test/**'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80, perFile: true },
    },
  },
});
