export default {
  '*.{scss,json}': 'pnpm run prettier',
  '*.{ts,html}': ['pnpm run prettier', 'pnpm run lint']
};
