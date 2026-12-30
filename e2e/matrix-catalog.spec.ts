import { MATRIX_EXPERIMENTS } from '../src/app/pages/matrix/matrix-experiments';
import { expectReady } from './support/assertions';
import { expect, test } from './support/site';
test('covers every published Matrix route and keeps planned cards out of navigation', async ({
  page,
}) => {
  await page.goto('/matrix');
  await expectReady(page);
  const available = MATRIX_EXPERIMENTS.filter((item) => item.status === 'available');
  const links = page.locator('a.featured-experiment');
  await expect(links).toHaveCount(available.length);
  for (const [index, experiment] of available.entries()) {
    const card = links.nth(index);
    await expect(card).toBeVisible();
    await expect(card).toHaveJSProperty('href', new URL(String(experiment.route), page.url()).href);
  }
  await expect(page.locator('.upcoming-list li')).toHaveCount(
    MATRIX_EXPERIMENTS.filter((item) => item.status === 'planned').length,
  );
  await expect(page.locator('.upcoming-list a')).toHaveCount(0);
});
