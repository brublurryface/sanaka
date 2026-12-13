import { expect, test } from '@playwright/test';

for (const state of ['illustrated', 'neutral']) {
  test('renders the ' + state + ' editorial hero', async ({ page }) => {
    await page.goto('/iframe.html?viewMode=story&id=editorial-cabecalho--' + state);
    const hero = page.getByRole('region', { name: 'Estudos de componentes' });
    await expect(hero).toBeVisible();
    const image = hero.locator('img');
    if (state === 'neutral') await expect(image).toHaveCount(0);
    else
      await expect
        .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
  });
}
