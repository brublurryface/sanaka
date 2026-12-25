import type { Locator } from '@playwright/test';
import { article } from './fixtures/wordpress';
import { expect, test } from './support/site';

async function expectSecondaryText(element: Locator, size: string, height: number) {
  await expect(element).toBeVisible();
  await expect(element).toHaveCSS('font-family', /^Inter,/);
  await expect(element).toHaveCSS('font-size', size);
  await expect(element).toHaveCSS('font-weight', '400');
  // O WebKit pode serializar 19,2 px como 19.200001px.
  const lineHeight = await element.evaluate((node) =>
    Number.parseFloat(getComputedStyle(node).lineHeight),
  );
  expect(lineHeight).toBeCloseTo(height, 4);
  await expect(element).toHaveCSS('color', 'rgb(211, 196, 173)');
}

test('keeps empty collections consistent with their own alignment and announcements', async ({
  page,
  site,
}) => {
  for (const [path, kind, alignment] of [
    ['/posts', 'archive', 'start'],
    ['/sanaka-loka', 'books', 'center'],
  ] as const) {
    site.emptyNext(kind);
    await page.goto(path);
    const message = page.locator('.sanaka-empty-state');
    await expect(message).toHaveRole('status');
    await expectSecondaryText(message, '16px', 24);
    await expect(message).toHaveCSS('text-align', alignment);
  }
});

test('uses the same scale across cards, studies, articles and book counts', async ({ page }) => {
  await page.goto('/posts');
  await expectSecondaryText(page.locator('.post-card time').first(), '12.8px', 19.2);
  await expectSecondaryText(page.locator('.post-card .sanaka-description').first(), '16px', 27.2);
  await page.goto('/matrix');
  await expectSecondaryText(
    page.locator('.featured-experiment .sanaka-description').first(),
    '16px',
    27.2,
  );
  await page.goto('/matrix/obolos');
  await expectSecondaryText(page.locator('.study-control-help').first(), '16px', 28.8);
  await page.goto('/posts/' + article.slug);
  await expectSecondaryText(page.locator('.post-reader__meta time'), '14.4px', 23.04);
  await expectSecondaryText(page.locator('.post-detail__progress-value'), '12.8px', 19.2);
  await page.goto('/sanaka-loka');
  await expectSecondaryText(
    page.locator('.sanakaverse-pagination .sanaka-counter'),
    '14.4px',
    23.04,
  );
});
