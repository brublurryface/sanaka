import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  // Os transformadores Angular e CSF processam até .stories.ts?raw.
  // Separe o texto original do módulo executável antes dessas transformações.
  plugins: [
    {
      name: 'catalog-source',
      enforce: 'pre',
      async resolveId(id, importer) {
        if (!id.endsWith('.stories.ts?catalog-source')) return;
        const file = await this.resolve(id.split('?')[0], importer, { skipSelf: true });
        return file && '\0catalog-source:' + file.id + '.js';
      },
      async load(id) {
        if (!id.startsWith('\0catalog-source:')) return;
        const file = id.slice('\0catalog-source:'.length, -3);
        this.addWatchFile(file);
        return (
          'export default ' +
          JSON.stringify(await readFile(file, 'utf8')).replaceAll('(', '\\u0028')
        );
      },
    },
  ],
  publicDir: false,
  resolve: {
    alias: {
      '/fonts': fileURLToPath(new URL('../public/fonts', import.meta.url)),
      '/icons': fileURLToPath(new URL('../public/icons', import.meta.url)),
    },
  },
});
