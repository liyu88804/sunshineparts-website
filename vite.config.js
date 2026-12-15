import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isSsr = process.env.VITE_SSR_BUILD === '1';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1'
  },
  build: {
    // The prerendered HTML paints the first screen, so keep chunks cacheable and small.
    rollupOptions: isSsr
      ? {}
      : {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules')) return 'vendor';
              if (id.includes('catalog-import')) return 'catalog-data';
              return undefined;
            }
          }
        }
  }
});