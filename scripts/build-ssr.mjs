// Builds the SSR bundle used by scripts/prerender.mjs.
import { build } from 'vite';

process.env.VITE_SSR_BUILD = '1';

await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/entry-server.jsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
    rollupOptions: {}
  }
});