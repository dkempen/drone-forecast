import type { CloudflareConfig } from 'cf/config';

export default {
  worker: {
    name: 'drone-forecast',
    compatibilityDate: '2027-01-01',
    assets: { notFoundHandling: 'single-page-application' },
  },
} satisfies CloudflareConfig;
