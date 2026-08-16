import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

const background = '#161616';

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { sizes: [512], resizeOptions: { background } },
    apple: { sizes: [180], resizeOptions: { background } },
  },
  images: ['src/assets/icons/favicon.svg'],
  headLinkOptions: { preset: '2023', basePath: 'icons/' },
  logLevel: 'silent',
});
