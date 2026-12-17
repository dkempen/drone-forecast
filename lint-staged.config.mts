import { defineConfig } from 'lint-staged/config';

export default defineConfig({
  '*.{ts,html}': ['pnpm lint', 'pnpm prettier'],
  '!(*.ts|*.html)': 'pnpm prettier',
});
