import type { Page } from '@playwright/test';

import { article } from './fixtures/wordpress';
import { expectArtworkShadow } from './support/editorial-intro';
import { expectReady } from './support/assertions';
import { deferred, expect, test, type Site } from './support/site';

const longContent = article.content.rendered.repeat(60);

async function openArticle(page: Page, site: Site, content: string): Promise<void> {
  const pending = site.holdNext('article');
  await page.goto('/posts/' + article.slug);
  await pending.requested;
  await pending.release({ json: [{ ...article, content: { rendered: content } }] });
  await expectReady(page);
}

async function percentage(page: Page): Promise<number> {
  return Number(await page.getByRole('progressbar').getAttribute('aria-valuenow'));
}

async function expectReadableControls(page: Page): Promise<void> {
  const controls = page.locator('.post-detail__threshold');
  await expect(controls).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      controls.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const header = document.querySelector('app-root > header')?.getBoundingClientRect();
        return !!header && bounds.top >= header.bottom - 1 && bounds.bottom <= innerHeight;
      }),
    )
    .toBe(true);
  await expect(page.locator('.post-detail__progress-value')).toHaveText(
    (await percentage(page)) + '%',
  );
}

test('keeps reading progress visible below the header from the middle to the end of an article', async ({
  page,
  site,
}) => {
  await openArticle(page, site, longContent);
  const progress = page.getByRole('progressbar');
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  const controls = page.locator('.post-detail__threshold');
  await expect(controls).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expectArtworkShadow(controls);
  const paragraphs = page.locator('.post-reader__content p');
  await paragraphs
    .nth(30)
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => percentage(page)).toBeGreaterThan(0);
  expect(await percentage(page)).toBeLessThan(100);
  await expectReadableControls(page);
  await expect(controls).toHaveCSS('text-shadow', 'none');
  await expect(controls).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  await paragraphs
    .last()
    .evaluate((element) => element.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
  await expectReadableControls(page);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await expect(controls).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('advances as a short WordPress article enters the viewport and completes at its end', async ({
  page,
  site,
}) => {
  const content =
    '<p class="wp-block-paragraph">O texto começa com <strong>uma pergunta</strong>.<br />' +
    'A leitura continua em outra linha.<br />Cada linha precisa aparecer durante a rolagem.</p>';
  await openArticle(page, site, content);
  const body = page.locator('.post-reader__content');
  await body.evaluate((element) => {
    element.scrollIntoView({ block: 'end', behavior: 'instant' });
    const height = element.getBoundingClientRect().height;
    window.scrollBy({ top: -height / 2, behavior: 'instant' });
  });
  await expect(body).toBeInViewport({ ratio: 0.3 });
  await expect.poll(() => percentage(page)).toBeGreaterThan(0);
  expect(await percentage(page)).toBeLessThan(100);
  await expectReadableControls(page);
  await body.evaluate((element) => element.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await expectReadableControls(page);
  await expect(page.locator('app-root > footer')).not.toBeInViewport();
});

test('updates the percentage when a late editorial image changes the body without another scroll', async ({
  page,
  site,
}) => {
  const requested = deferred<void>();
  const release = deferred<void>();
  await page.route('**/browser-reading-image.svg', async (route) => {
    requested.resolve();
    await release.promise;
    await route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="3600"></svg>',
    });
  });
  try {
    await openArticle(
      page,
      site,
      longContent + '<img src="/browser-reading-image.svg" alt="Ilustração de teste" />',
    );
    await requested.promise;
    await page
      .locator('.post-reader__content p')
      .nth(20)
      .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect.poll(() => percentage(page)).toBeGreaterThan(0);
    await expectReadableControls(page);
    const before = await percentage(page);
    release.resolve();
    await expect
      .poll(() =>
        page
          .locator('.post-reader__content img')
          .evaluate((image: HTMLImageElement) => image.complete && image.naturalHeight > 0),
      )
      .toBe(true);
    await expect.poll(() => percentage(page)).toBeLessThan(before);
    await expectReadableControls(page);
  } finally {
    release.resolve();
  }
});

test('recalculates the visible reading area when the viewport height changes', async ({
  page,
  site,
}) => {
  await openArticle(page, site, longContent);
  await page
    .locator('.post-reader__content p')
    .nth(30)
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => percentage(page)).toBeGreaterThan(0);
  const before = await percentage(page);
  const size = page.viewportSize();
  if (!size) throw new Error('O cenário precisa de um viewport definido.');
  await page.setViewportSize({ width: size.width, height: size.height - 200 });
  await expect.poll(() => percentage(page)).toBeLessThan(before);
  await expectReadableControls(page);
});

test('starts a new reading when browser Back returns from the archive in the same tab', async ({
  page,
  site,
}) => {
  await openArticle(page, site, longContent);
  await page
    .locator('.post-reader__content p')
    .last()
    .evaluate((element) => element.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await page.locator('.post-detail__back').click();
  await expect(page).toHaveURL(/\/posts$/);
  await expectReady(page);

  const pending = site.holdNext('article');
  await page.goBack();
  await pending.requested;
  await pending.release({ json: [{ ...article, content: { rendered: longContent } }] });
  await expectReady(page);
  await expect(page).toHaveURL(new RegExp('/posts/' + article.slug + '$'));
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
});
