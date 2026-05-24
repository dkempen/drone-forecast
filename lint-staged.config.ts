export default {
  '*.{scss}': 'pnpm prettier',
  '*.{ts,html}': ['pnpm prettier', 'pnpm lint'],
};
