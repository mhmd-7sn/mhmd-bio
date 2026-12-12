import { defineConfig } from 'astro/config';

// Custom domain is served from the root, so `base` stays unset.
export default defineConfig({
  site: 'https://mhmd.7sn.co',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { effort: 4 },
        webp: { effort: 4 },
      },
    },
  },
});
