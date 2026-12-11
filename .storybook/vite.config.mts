import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '/fonts': fileURLToPath(new URL('../public/fonts', import.meta.url)),
      '/icons': fileURLToPath(new URL('../public/icons', import.meta.url)),
    },
  },
});
