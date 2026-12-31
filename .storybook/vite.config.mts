import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { normalizePath } from 'vite';
import { syntaxTokens } from '../scripts/design-system/syntax-tokens.mjs';
import type { CodeSource } from '../src/app/shared/code/code-source.ts';

function typescript(text: string): CodeSource {
  return { text, tokens: syntaxTokens(text) };
}
const directory = normalizePath(fileURLToPath(new URL('../storybook/components', import.meta.url)));

// Inclua apenas componentes da aplicação importados diretamente, sem serviços,
// dados dos estudos ou dependências de terceiros.
async function catalogSource(file: string, watch: (file: string) => void) {
  const source = await readFile(file, 'utf8');
  const files: Record<string, CodeSource> = {};
  const imports = source.matchAll(/from ['"]\.\.\/\.\.\/(src\/app\/[\w/-]+)['"]/g);
  for (const [, path] of imports) {
    const absolute = resolve(directory, '../..', path);
    const code = await readFile(absolute + '.ts', 'utf8');
    if (!code.includes('@Component(')) continue;
    watch(absolute + '.ts');
    files[path + '.ts'] = typescript(code);
    for (const [, asset] of code.matchAll(
      /(?:templateUrl|styleUrl):\s*['"]\.\/([\w-]+\.(?:html|scss|css))['"]/g,
    )) {
      const assetPath = resolve(dirname(absolute), asset);
      watch(assetPath);
      const text = await readFile(assetPath, 'utf8');
      files[normalizePath(dirname(path)) + '/' + asset] = {
        text,
        tokens: [{ start: 0, end: text.length, className: '' }],
      };
    }
  }
  const component = source
    .replaceAll("from '../../src/app/", "from './")
    .replaceAll("from '../../src/shared/", "from '../shared/");
  return { source: typescript(component), files };
}

export default defineConfig({
  // O compilador Angular também processa consultas ?raw.
  // Separe o texto original do módulo executável antes dessas transformações.
  plugins: [
    {
      name: 'catalog-source',
      enforce: 'pre',
      async resolveId(id, importer) {
        if (!id.endsWith('.ts?catalog-source')) return;
        const file = await this.resolve(id.split('?')[0], importer, { skipSelf: true });
        if (!file || normalizePath(dirname(file.id)) !== directory)
          throw new Error('Origem fora do catálogo');
        return '\0catalog-source:' + file.id + '.js';
      },
      async load(id) {
        if (!id.startsWith('\0catalog-source:')) return;
        const file = id.slice('\0catalog-source:'.length, -3);
        this.addWatchFile(file);
        return (
          'export default ' +
          JSON.stringify(await catalogSource(file, (path) => this.addWatchFile(path))).replaceAll(
            '(',
            '\\u0028',
          )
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
