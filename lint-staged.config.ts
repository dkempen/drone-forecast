export default {
  '*.{scss,json}': 'pnpm prettier',
  '*.{ts,html}': ['pnpm prettier', 'pnpm lint']
};
