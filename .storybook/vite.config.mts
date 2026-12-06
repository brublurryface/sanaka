import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '/icons': fileURLToPath(new URL('../public/icons', import.meta.url)),
    },
  },
});
