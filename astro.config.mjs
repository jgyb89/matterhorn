// astro.config.mjs
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://joeymatterhorn.com';
const BASE_PATH = process.env.PUBLIC_BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  image: {
    // Allow Astro's <Image /> optimizer to process images hosted on WordPress
    domains: ['wp.joeymatterhorn.com', 'joeymatterhorn.com'],
  },
  integrations: [
    react(),
    sitemap({
      // Exclude private conversion routes from sitemap.xml
      filter: (page) => !page.includes('/thankyou/'),
    }),
  ],
  vite: {
    resolve: {
      // Prevents duplicate React instances and `_jsxDEV is not a function` Vite cache errors
      dedupe: ['react', 'react-dom'],
    },
  },
});
