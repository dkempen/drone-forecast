import type { CloudflareConfig } from 'cf/config';

export default {
  worker: {
    name: 'drone-forecast',
    compatibilityDate: '2027-01-01',
    domains: ['droneforecast.nl'],
    assets: { notFoundHandling: 'single-page-application' },
    observability: { enabled: true },
    previewUrls: false,
  },
} satisfies CloudflareConfig;
