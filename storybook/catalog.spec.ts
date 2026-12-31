import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import patterns from './patterns.json';

interface Entry {
  id: string;
  title: string;
  type: string;
  importPath: string;
}
const index: { entries: Record<string, Entry> } = JSON.parse(
  readFileSync('dist/design-system/index.json', 'utf8'),
);
const groups = new Set(Object.keys(patterns).map((id) => id.split('--')[0]));
const stories = Object.values(index.entries).filter((item) => item.type === 'story');
async function openStory(page: Page, id: string) {
  await page.goto('/iframe.html?viewMode=story&id=' + id);
  if (id === 'controles-seletor--open') {
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
  }
  return page.getByRole('complementary', { name: 'Guia de uso' });
}
function componentName(entry: Entry) {
  if (entry.id.startsWith('avisos-carregamento--') && !entry.id.endsWith('--default'))
    return 'indicator';
  return entry.importPath.split('/').pop()!.replace('.stories.ts', '');
}
for (const entry of stories) {
  test(
    'offers a standalone Angular component and its consumer in ' + entry.id,
    async ({ page }) => {
      expect(groups.has(entry.id.split('--')[0])).toBe(true);
      expect(entry.title).not.toMatch(/^Matrix\//);
      const guide = await openStory(page, entry.id);
      await guide.locator('summary').first().click();
      await expect(
        page.locator(
          '#storybook-root app-matrix-catalog,app-matrix-study-frame,app-jogo-lab,app-obolos-lab,app-entregas-lab,app-padaria-lab',
        ),
      ).toHaveCount(0);
      const name = componentName(entry);
      const code = guide.getByLabel('Componente Angular', { exact: true });
      await expect(code).toBeVisible();
      for (const block of [code, guide.getByLabel('Uso Angular')]) {
        await expect(block.locator('.token-keyword').first()).toHaveCSS(
          'color',
          'rgb(197, 134, 192)',
        );
        await expect(block.locator('.token-string').first()).toHaveCSS(
          'color',
          'rgb(206, 145, 120)',
        );
      }
      const expected = readFileSync('storybook/components/' + name + '.ts', 'utf8')
        .replaceAll('../../src/app/', './')
        .replaceAll('../../src/shared/', '../shared/');
      expect((await code.textContent())?.replaceAll('\r\n', '\n')).toBe(
        expected.replaceAll('\r\n', '\n'),
      );
      await expect(guide.getByLabel('Uso Angular')).toContainText("from './" + name + "'");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1);
    },
  );
}

async function copy(page: Page, button: string, message: string) {
  const guide = page.locator('aside');
  await guide.getByRole('button', { name: button, exact: true }).click();
  await expect(guide.getByText(message, { exact: true })).toBeVisible();
  return page.evaluate(() => navigator.clipboard.readText());
}

test('compiles the clipboard output from every story in a separate Angular consumer', async ({
  page,
  browserName,
  context,
}) => {
  test.setTimeout(180000);
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  } else {
    // O Playwright não expõe a permissão de leitura da área de transferência no WebKit.
    await page.addInitScript(() => {
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            copied = text;
          },
          readText: async () => copied,
        },
      });
    });
  }
  const root = mkdtempSync('dist/angular-copy-');
  try {
    cpSync('src', join(root, 'src'), { recursive: true });
    const files: string[] = [];
    for (const entry of stories) {
      await openStory(page, entry.id);
      const source = await copy(page, 'Copiar componente', 'Componente copiado.');
      const usage = await copy(page, 'Copiar uso', 'Uso copiado.');
      expect(source).toContain('@Component(');
      expect(source + usage).not.toMatch(/storybook|\.stories\.ts|catalog-providers/i);
      if (entry.id === 'controles-seletor--selected')
        expect(usage).toContain('"value": "canalizacoes"');
      if (entry.id === 'controles-busca--joined') expect(usage).toContain('"joined": true');
      writeFileSync(join(root, 'src/app', componentName(entry) + '.ts'), source);
      const consumer = 'src/app/' + entry.id + '.ts';
      files.push(consumer);
      writeFileSync(join(root, consumer), usage);
    }
    writeFileSync(
      join(root, 'tsconfig.json'),
      JSON.stringify({
        extends: '../../tsconfig.json',
        compilerOptions: { types: ['node'] },
        files,
      }),
    );
    execFileSync(
      process.execPath,
      [
        resolve('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js'),
        '--project',
        root,
        '--noEmit',
      ],
      { stdio: 'pipe' },
    );
    const guide = await openStory(page, 'avisos-carregamento--compact');
    await guide.locator('summary').first().click();
    for (const suffix of ['ts', 'html', 'scss']) {
      const path = 'src/app/shared/loading-indicator/loading-indicator.' + suffix;
      const summary = guide.getByText(path, { exact: true });
      await summary.click();
      if (suffix === 'ts') {
        await expect(
          guide.getByLabel(path, { exact: true }).locator('.token-keyword').first(),
        ).toHaveCSS('color', 'rgb(197, 134, 192)');
      }
      const copied = await copy(page, 'Copiar arquivo', 'Arquivo copiado.');
      expect(copied.replaceAll('\r\n', '\n')).toBe(
        readFileSync(path, 'utf8').replaceAll('\r\n', '\n'),
      );
      await summary.click();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('reveals the code for manual selection if clipboard access is denied', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  const guide = await openStory(page, 'controles-seletor--default');
  await guide.getByRole('button', { name: 'Copiar componente' }).click();
  await expect(guide.getByLabel('Componente Angular')).toBeVisible();
  await expect(guide.getByText(/Cópia indisponível/)).toBeVisible();
});
