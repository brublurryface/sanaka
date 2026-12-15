import { expect, test } from '@playwright/test';

for (const state of ['default', 'illustrated', 'compact']) {
  test('renders the ' + state + ' editorial hero', async ({ page }) => {
    await page.goto('/iframe.html?viewMode=story&id=editorial-cabecalho--' + state);
    const hero = page.getByRole('region', { name: 'Estudos de componentes' });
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
    if (state === 'default') {
      await expect(image).toHaveAttribute('src', '/images/editorial/constellation.webp');
      await expect(image).toHaveAttribute('alt', '');
      await expect(image).toHaveCSS('object-fit', 'contain');
      const art = await image.boundingBox();
      const title = await hero.getByRole('heading').boundingBox();
      expect(art!.y + art!.height).toBeLessThanOrEqual(title!.y);
    } else {
      await expect(image).toHaveCSS('object-fit', 'cover');
      await expect(hero.locator('.sanaka-atmosphere-hero__veil')).toHaveCount(1);
    }
  });
}
test('documents each hero once with distinct heading associations', async ({ page }) => {
  await page.goto('/iframe.html?viewMode=docs&id=editorial-cabecalho--docs');
  const heroes = page.locator('.sanaka-atmosphere-hero');
  await expect(heroes).toHaveCount(3);
  for (const variant of ['default', 'cinematic', 'compact']) {
    await expect(page.locator('.sanaka-atmosphere-hero--' + variant)).toHaveCount(1);
  }
  const ids = await heroes.evaluateAll((items) =>
    items.map((el) => el.getAttribute('aria-labelledby')),
  );
  expect(new Set(ids).size).toBe(3);
});
