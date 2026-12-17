import { defineConfig } from 'lint-staged/config';

export default defineConfig({
  '*.{ts,html}': ['pnpm lint', 'pnpm exec prettier --write'],
  '*.{scss,json,md,yaml,mts}': 'pnpm exec prettier --write',
});
