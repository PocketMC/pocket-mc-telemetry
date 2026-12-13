import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages configure-pages can return a base path without a trailing slash.
// HTML %BASE_URL% interpolation and service-worker URLs require that separator.
const basePath = (process.env.BASE_PATH?.trim() || '/').replace(/\/+$/, '') + '/';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: basePath,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
