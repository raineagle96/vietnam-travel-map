import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// BASE_PATH dùng khi deploy lên GitHub Pages (vd /vietnam-travel-map/)
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
});
