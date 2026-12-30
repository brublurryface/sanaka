import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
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
for (const entry of Object.values(index.entries).filter((item) => item.type === 'story')) {
  test(
    'offers a registered standalone example and its exact source in ' + entry.id,
    async ({ page }) => {
      expect(groups.has(entry.id.split('--')[0])).toBe(true);
      expect(entry.title).not.toMatch(/^Matrix\//);
      await page.goto('/iframe.html?viewMode=story&id=' + entry.id);
      const guide = page.getByRole('complementary', { name: 'Guia de uso' });
      if (entry.id === 'controles-seletor--open') {
        await expect(page.getByRole('listbox')).toBeVisible();
        await page.keyboard.press('Escape');
      }
      await guide.locator('summary').click();
      await expect(
        page.locator(
          '#storybook-root app-matrix-catalog,app-jogo-lab,app-obolos-lab,app-entregas-lab,app-padaria-lab',
        ),
      ).toHaveCount(0);
      const code = guide.locator('pre');
      await expect(code).toBeVisible();
      expect((await code.textContent())?.replaceAll('\r\n', '\n')).toBe(
        readFileSync(entry.importPath, 'utf8').replaceAll('\r\n', '\n'),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1);
    },
  );
}

test('copies the exact running select example from the catalog', async ({
  page,
  browserName,
  context,
}) => {
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  } else {
    // O WebKit não concede as permissões de leitura do Chromium no Playwright.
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
  await page.goto('/iframe.html?viewMode=story&id=controles-seletor--default');
  const guide = page.locator('aside');
  await guide.locator('summary').click();
  await guide.getByRole('button', { name: 'Copiar exemplo' }).click();
  await expect(guide.getByRole('status')).toHaveText('Código copiado.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await guide.locator('pre').textContent(),
  );
});
