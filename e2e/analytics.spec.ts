import type { APIRequestContext, Page } from '@playwright/test';

import { analyticsFixtureId as fixtureId, analyticsFixtureOrigin } from './fixtures/analytics';
import { article } from './fixtures/wordpress';
import { expectReady, fullPageLoading } from './support/assertions';
import { expectSabalaReady } from './support/sabala-renderer';
import { expect, test } from './support/site';

test.use({ storageState: { cookies: [], origins: [] } });

const publicOrigin = 'https://sanaka.com.br';
const storageKey = `sanaka.analytics.v1.${fixtureId}`;
const cookieQuote =
  'Lembre-se que você aceitou todos os cookies antes de aceitar um corpo físico, hein?';

async function isolatedAnalytics(page: Page, request: APIRequestContext) {
  let tagLoads = 0;
  expect(new URL(analyticsFixtureOrigin).hostname).toBe('127.0.0.1');
  // The public origin exists only in this browser fixture. Every response is local or simulated.
  await page.route(`${publicOrigin}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/security/csp-reports') return route.fulfill({ status: 204 });
    expect(route.request().method()).toBe('GET');
    const local = await request.get(analyticsFixtureOrigin + url.pathname + url.search, {
      maxRedirects: 0,
    });
    await route.fulfill({ response: local });
  });
  await page.route('https://www.googletagmanager.com/**', async (route) => {
    expect(new URL(route.request().url()).searchParams.get('id')).toBe(fixtureId);
    tagLoads++;
    await route.fulfill({
      contentType: 'application/javascript',
      body: "document.cookie='sanaka_ga=test; Path=/; Secure'; document.cookie='unrelated=test; Path=/; Secure';",
    });
  });
  return () => tagLoads;
}

function commands(page: Page): Promise<unknown[][]> {
  return page.evaluate(() => {
    const layer = (window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
    return layer.map((entry) => Array.from(entry));
  });
}

async function pageViews(page: Page) {
  return (await commands(page)).filter(
    ([action, name]) => action === 'event' && name === 'page_view',
  );
}

for (const language of ['pt-BR', 'en']) {
  test(`refreshes an older cached ${language} dictionary before presenting cookie choices`, async ({
    page,
    request,
  }) => {
    const response = await request.get(`/i18n/${language}.json`);
    expect(response.ok()).toBe(true);
    const translations = await response.json();
    const labels = translations.analytics;
    delete translations.analytics;

    await page.addInitScript(
      ({ language, translations }) => {
        localStorage.setItem('sanaka.language', language);
        const fetch = window.fetch.bind(window);
        // Model an older dictionary that the browser still considers fresh.
        window.fetch = (input, options) => {
          const request = new Request(input, options);
          if (
            new URL(request.url).pathname === `/i18n/${language}.json` &&
            request.cache === 'default'
          ) {
            return Promise.resolve(
              new Response(JSON.stringify(translations), {
                headers: { 'content-type': 'application/json' },
              }),
            );
          }
          return fetch(input, options);
        };
      },
      { language, translations },
    );

    await page.goto('/');
    const banner = page.getByRole('region', { name: labels.preferences });
    await expect(banner.getByRole('heading')).toHaveText(labels.quote);
    await expect(banner.getByRole('button', { name: labels.accept })).toBeVisible();
    await expect(banner.getByRole('link', { name: labels.googlePrivacy })).toBeVisible();
    await expect(banner).not.toContainText('analytics.');
    await banner.getByRole('button', { name: labels.decline }).click();
    await expect(banner).toBeHidden();
    expect(await commands(page)).toEqual([]);
  });
}

test('keeps the local cookie banner in view while scrolling and remembers the choice', async ({
  page,
  site,
}) => {
  await page.goto('/');
  const banner = page.locator('#analytics-banner');
  const quote = banner.getByRole('heading');
  const preferences = page.getByRole('button', { name: 'Preferências de cookies', exact: true });
  const accept = banner.getByRole('button', { name: 'Aceitar análise' });
  const decline = banner.getByRole('button', { name: 'Recusar análise' });
  await expect(page.getByRole('region', { name: 'Preferências de cookies' })).toBeInViewport({
    ratio: 0.95,
  });
  await expect(quote).toHaveText(cookieQuote);
  await expect(quote).toHaveCSS('font-weight', '700');
  await expect(accept).toBeInViewport();
  await expect(decline).toBeInViewport();
  const initialBounds = (await banner.boundingBox())!;
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
  }));
  expect(initialBounds.x).toBeCloseTo(0, 0);
  expect(initialBounds.width).toBeCloseTo(viewport.width, 0);
  expect(initialBounds.y + initialBounds.height).toBeCloseTo(viewport.height, 0);
  await page.evaluate(() => window.scrollTo({ top: 240, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(banner).toBeInViewport({ ratio: 0.95 });
  expect((await banner.boundingBox())!.y).toBeCloseTo(initialBounds.y, 0);

  const archive = site.holdNext('archive');
  await page.locator('.main-nav').getByRole('link', { name: 'Posts' }).click();
  await archive.requested;
  await expect(fullPageLoading(page)).toBeVisible();
  await expect(banner).toBeHidden();
  await archive.release();
  await expectReady(page);
  await expect(banner).toBeInViewport({ ratio: 0.95 });

  const scrollBeforeChoice = await page.evaluate(() => window.scrollY);
  await accept.click();
  await expect(banner).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeChoice);

  await page.reload();
  await expectReady(page);
  await expect(preferences).toBeVisible();
  await expect(preferences).toHaveText('');
  const cookie = preferences.locator('img');
  await expect(cookie).toHaveAttribute('src', '/images/cookie.svg');
  await expect
    .poll(() => cookie.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  const target = (await preferences.boundingBox())!;
  expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(44);
  await expect(banner).toBeHidden();
  await preferences.focus();
  await preferences.press('Enter');
  await expect(quote).toBeFocused();
  await expect(accept).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(banner).toBeHidden();
  await expect(preferences).toBeFocused();
  await preferences.click();
  await decline.click();
  await expect(banner).toBeHidden();
  await expect(preferences).toBeFocused();
  await preferences.click();
  await expect(decline).toHaveAttribute('aria-pressed', 'true');
  await banner.getByRole('button', { name: 'Fechar preferências de cookies' }).click();
  await expect(banner).toBeHidden();

  expect(await commands(page)).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).not.toContain('sanaka_ga');
});

test('measures published pages once after consent, filters URL data, and honors withdrawal', async ({
  page,
  request,
  site,
}) => {
  const tagLoads = await isolatedAnalytics(page, request);
  await page.goto(`${publicOrigin}/posts/${article.slug}?email=synthetic@example.test#editorial`, {
    referer: 'https://origem.example/private?token=synthetic',
  });
  await expectReady(page);
  await expect(page.getByRole('heading', { name: article.title.rendered })).toBeVisible();
  await expect(page.getByRole('heading', { name: cookieQuote, exact: true })).toBeVisible();
  const accept = page.getByRole('button', { name: 'Aceitar análise' });
  await expect(accept).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recusar análise' })).toBeVisible();
  expect(tagLoads()).toBe(0);
  expect(await commands(page)).toEqual([]);

  await accept.click();
  await expect
    .poll(() => pageViews(page))
    .toEqual([
      [
        'event',
        'page_view',
        {
          page_location: `${publicOrigin}/posts/${article.slug}`,
          page_referrer: 'https://origem.example/',
          page_title: 'Sanaka',
          send_to: fixtureId,
        },
      ],
    ]);
  expect((await commands(page)).find(([event]) => event === 'config')).toEqual([
    'config',
    fixtureId,
    expect.objectContaining({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    }),
  ]);
  expect(JSON.stringify(await commands(page))).not.toMatch(/synthetic|editorial|\/private/);
  expect(tagLoads()).toBe(1);

  const mainNav = page.locator('.main-nav');
  await mainNav.getByRole('link', { name: 'Posts' }).click();
  await expectReady(page);
  await expect.poll(async () => (await pageViews(page)).length).toBe(2);
  await page.getByRole('link', { name: 'Newsletter', exact: true }).click();
  await expect(page).toHaveURL(/\/posts#newsletter$/u);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cookie preferences', exact: true })).toBeVisible();
  expect(await pageViews(page)).toHaveLength(2);

  const books = site.holdNext('books');
  await page.getByRole('link', { name: 'Sanaka-loka', exact: true }).click();
  await books.requested;
  await expectSabalaReady(page);
  await books.release();
  await expectReady(page);
  await expect.poll(async () => (await pageViews(page)).length).toBe(3);
  expect((await pageViews(page)).at(-1)?.[2]).toMatchObject({
    page_location: `${publicOrigin}/sanaka-loka`,
  });
  expect(tagLoads()).toBe(1);

  await page.getByRole('button', { name: 'Cookie preferences', exact: true }).click();
  await page.getByRole('button', { name: 'Decline analytics' }).click();
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), fixtureId)).toBe(
    true,
  );
  expect(await page.evaluate(() => document.cookie)).toBe('unrelated=test');
  await mainNav.getByRole('link', { name: 'Matrix' }).click();
  await expect(page).toHaveURL(`${publicOrigin}/matrix`);
  await expectReady(page);
  expect(await pageViews(page)).toHaveLength(3);
  await page.reload();
  await expectReady(page);
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), storageKey))
    .toBe('denied');
  expect(await pageViews(page)).toHaveLength(0);
  expect(tagLoads()).toBe(1);
});

test('leaves collection off after an initial refusal', async ({ page, request }) => {
  const tagLoads = await isolatedAnalytics(page, request);
  await page.goto(`${publicOrigin}/`);
  await page.getByRole('button', { name: 'Recusar análise' }).click();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Preferências de cookies', exact: true }),
  ).toBeVisible();
  await expect(page.locator('#analytics-banner')).toBeHidden();
  expect(tagLoads()).toBe(0);
  expect(await commands(page)).toEqual([]);
});

test('leaves the tag unloaded on an unavailable article, even with saved consent', async ({
  page,
  site,
  request,
}) => {
  const tagLoads = await isolatedAnalytics(page, request);
  await page.addInitScript(
    ({ origin, key }) => {
      if (location.origin === origin) localStorage.setItem(key, 'granted');
    },
    { origin: publicOrigin, key: storageKey },
  );
  site.emptyNext('article');
  await page.goto(`${publicOrigin}/posts/publicacao-indisponivel?token=synthetic`);
  await expect(page.getByRole('status')).toContainText('Esta publicação não foi encontrada.');
  await expect(
    page.getByRole('button', { name: 'Preferências de cookies', exact: true }),
  ).toBeVisible();
  expect(tagLoads()).toBe(0);
  expect(await pageViews(page)).toEqual([]);
  await page.getByRole('link', { name: 'Voltar à biblioteca' }).click();
  await expectReady(page);
  await expect.poll(async () => (await pageViews(page)).length).toBe(1);
  await expect.poll(tagLoads).toBe(1);
  expect(JSON.stringify(await commands(page))).not.toMatch(/publicacao-indisponivel|synthetic/);
});
