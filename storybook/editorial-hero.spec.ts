import { expectEditorialCopy, expectEditorialIntro } from '../e2e/support/editorial-intro';
import { expect, test } from '@playwright/test';

for (const state of ['default', 'illustrated', 'compact']) {
  test('renders the ' + state + ' editorial hero', async ({ page }) => {
    await page.goto('/iframe.html?viewMode=story&id=editorial-cabecalho--' + state);
    const hero = page.getByRole('region', { name: /Quem transcende\s*Sanaka\?/ });
    await expect(hero).toBeVisible();
    const image = hero.locator('img');
    if (state === 'compact') {
      await expect(image).toHaveCount(0);
      await expect(hero.locator('.sanaka-atmosphere-hero__veil')).toHaveCount(0);
      return;
    }
    await expect
      .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    await expect(image).toHaveAttribute(
      'src',
      state === 'default'
        ? '/images/editorial/constellation.webp'
        : '/images/about/about-atmosphere-desktop.webp',
    );
    await expectEditorialCopy(hero);
    await expectEditorialIntro(hero);
    await expect(image).toHaveAttribute('alt', state === 'default' ? '' : /dragões de sombra/);
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect(hero.locator('.sanaka-atmosphere-hero__veil')).toHaveCount(1);
    expect(await image.boundingBox()).toEqual(await hero.boundingBox());
  });
}

test('keeps the About introduction in place when artwork changes', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1605, height: 570 });
  async function positions(state: string) {
    await page.goto('/iframe.html?viewMode=story&id=editorial-cabecalho--' + state);
    const hero = page.getByRole('region', { name: /Quem transcende\s*Sanaka\?/ });
    await expect(hero.getByText('Um quebra-cabeça pessoal', { exact: false })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const items = hero.locator('p,h1 span');
    await expect(items).toHaveCount(4);
    return items.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()));
  }
  expect(await positions('default')).toEqual(await positions('illustrated'));
});

test('documents each hero once with distinct heading associations', async ({ page }) => {
  await page.goto('/iframe.html?viewMode=docs&id=editorial-cabecalho--docs');
  const heroes = page.locator('.sanaka-atmosphere-hero');
  await expect(heroes).toHaveCount(3);
  await expect(page.locator('.sanaka-atmosphere-hero--cinematic')).toHaveCount(2);
  await expect(page.locator('.sanaka-atmosphere-hero--compact')).toHaveCount(1);
  for (const hero of await page.locator('.sanaka-atmosphere-hero--cinematic').all()) {
    await expectEditorialCopy(hero);
    await expectEditorialIntro(hero);
  }
  const ids = await heroes.evaluateAll((items) =>
    items.map((el) => el.getAttribute('aria-labelledby')),
  );
  expect(new Set(ids).size).toBe(3);
});
