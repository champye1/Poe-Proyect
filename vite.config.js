import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // poe.ninja — new API paths (active as of May 2026)
      '/ninja/item': {
        target: 'https://poe.ninja',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ninja\/item/, '/poe1/api/economy/stash/current/item/overview'),
      },
      '/ninja/currency': {
        target: 'https://poe.ninja',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ninja\/currency/, '/poe1/api/economy/stash/current/currency/overview'),
      },
      // GGG public ladder API for builds section
      '/poe-ladder': {
        target: 'https://api.pathofexile.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/poe-ladder/, '/ladders'),
        headers: { 'User-Agent': 'POEMarketTracker/1.0' },
      },
      // GGG leagues API for active league detection
      '/poe-leagues': {
        target: 'https://api.pathofexile.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/poe-leagues/, '/leagues'),
        headers: { 'User-Agent': 'POEMarketTracker/1.0' },
      },
      // poe.trade search API — POST to create a search and get an ID
      '/poe-trade': {
        target: 'https://www.pathofexile.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/poe-trade/, '/api/trade/search'),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Origin': 'https://www.pathofexile.com',
          'Referer': 'https://www.pathofexile.com/trade/search',
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.js'],
  },
});
