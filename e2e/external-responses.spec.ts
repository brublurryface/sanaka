import { expectSearchAppearance } from '../testing/search-appearance';
import { expectRetryAppearance, expectRetryNotice } from '../testing/retry-appearance';
import { article, books } from './fixtures/wordpress';
import { expectReady, fullPageLoading } from './support/assertions';
import { expect, test, type RequestKind } from './support/site';

const collections: readonly {
  path: string;
  kind: RequestKind;
  visibleContent: string;
}[] = [
  { path: '/posts', kind: 'archive', visibleContent: article.title.rendered },
  { path: `/posts/${article.slug}`, kind: 'article', visibleContent: article.title.rendered },
  { path: '/sanaka-loka', kind: 'books', visibleContent: 'Volume de teste' },
  { path: '/sobre', kind: 'cycles', visibleContent: 'I — Fragmento de teste' },
];

for (const collection of collections) {
  test(`recovers ${collection.path} after malformed HTTP 200 JSON`, async ({ page, site }) => {
    const malformed = site.holdNext(collection.kind);
    await page.goto(collection.path);
    await malformed.requested;
    await expect(fullPageLoading(page)).toBeVisible();
    await malformed.release({ json: { unexpected: 'object instead of collection' } });
    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expectReady(page);
    expect(site.count(collection.kind)).toBe(1);
    if (collection.kind === 'article') {
      await expect(page.getByText('Esta publicação não foi encontrada.')).toHaveCount(0);
    }
    await expectRetryNotice(
      alert,
      collection.kind === 'article' || collection.kind === 'books' ? 'center' : 'start',
    );
    const retry = site.holdNext(collection.kind);
    await alert.getByRole('button').click();
    await retry.requested;
    await retry.release();
    await expect(alert).toHaveCount(0);
    await expectReady(page);
    if (collection.kind === 'books') {
      await expect(
        page.getByRole('link', { name: new RegExp(collection.visibleContent) }),
      ).toBeVisible();
    } else {
      await expect(
        page.getByRole('heading', { name: collection.visibleContent, exact: true }),
      ).toBeVisible();
    }
    expect(site.count(collection.kind)).toBe(2);
  });
}

test('does not query publications until a malformed editorial boundary is revalidated', async ({
  page,
  site,
}) => {
  const policy = site.holdNext('policy');
  await page.goto('/posts');
  await policy.requested;
  await policy.release({ json: { unexpected: 'policy' } });
  const alert = page.locator('.posts-feedback[role="alert"]');
  await expect(alert).toBeVisible();
  await expectReady(page);
  expect(site.count('archive')).toBe(0);
  await alert.getByRole('button').click();
  await expect(page.getByRole('heading', { name: article.title.rendered })).toBeVisible();
  const categoryFeedback = page.locator('.posts-filters__feedback[role="alert"]');
  await expect(categoryFeedback).toBeVisible();
  await expectRetryNotice(categoryFeedback, 'start');
  await categoryFeedback.getByRole('button').click();
  await expect(categoryFeedback).toHaveCount(0);
  await expect(alert).toHaveCount(0);
  expect(site.count('archive')).toBe(1);
  expect(site.count('policy')).toBe(2);
});

test('retains the reader when optional category JSON is malformed', async ({ page, site }) => {
  const categories = site.holdNext('categories');
  await page.goto(`/posts/${article.slug}`);
  await categories.requested;
  await expectReady(page);
  await categories.release({ json: { unexpected: 'categories' } });
  await expect(page.getByRole('heading', { name: article.title.rendered })).toBeVisible();
  await expect(page.locator('.post-reader__content')).toContainText(
    'Conteúdo editorial de teste, preservado depois da retentativa.',
  );
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(site.count('article')).toBe(1);
});

test('retries a malformed NASA search instead of presenting a false empty result', async ({
  page,
  request,
}) => {
  const preview = 'https://images-assets.nasa.gov/image/browser-test/browser-test~thumb.jpg';
  const existingArtwork = await request.get('/images/posts/temple/hamsa.svg');
  expect(existingArtwork.status()).toBe(200);
  const artwork = await existingArtwork.body();
  await page.route(preview, async (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: artwork }),
  );
  let searches = 0;
  await page.route('https://images-api.nasa.gov/search?**', async (route) => {
    expect(route.request().method()).toBe('GET');
    searches++;
    await route.fulfill({
      json:
        searches === 1
          ? { collection: { items: {} } }
          : {
              collection: {
                items: [
                  {
                    data: [
                      {
                        nasa_id: 'browser-test',
                        title: 'Imagem NASA de teste',
                        media_type: 'image',
                      },
                    ],
                    links: [{ rel: 'preview', render: 'image', href: preview }],
                  },
                ],
                metadata: { total_hits: 1 },
              },
            },
    });
  });
  await page.goto('/matrix/rest-api');
  await expectReady(page);
  await expectSearchAppearance(
    page.locator('#image-query'),
    page.getByRole('button', { name: 'Limpar busca' }),
  );
  await page.locator('#image-query').fill('browser test query');
  await page.locator('.portal-controls__submit').click();
  const portal = page.locator('app-arcane-portal');
  await expect(portal.locator('.portal--error')).toBeVisible();
  await expect(portal.locator('.portal--empty')).toHaveCount(0);
  expect(searches).toBe(1);
  const retry = portal.getByRole('button', { name: 'Tentar novamente' });
  await expectRetryAppearance(portal.locator('.portal-retry p'), retry);
  await retry.click();
  await expect(portal.locator('.portal--success')).toBeVisible();
  await expect(portal.locator('.portal__image--ready')).toBeVisible();
  await expect(portal.getByRole('heading', { name: 'Imagem NASA de teste' })).toBeVisible();
  expect(searches).toBe(2);
});

test('keeps newsletter input and consent until the server confirms a request', async ({
  page,
  site,
  baseURL,
}) => {
  const availability = site.holdNext('newsletter');
  await page.goto('/posts#newsletter');
  await availability.requested;
  await availability.release({ json: { available: 'false' } });
  const section = page.locator('app-newsletter-signup');
  await expect(section.locator('form')).toHaveCount(0);

  await expectRetryAppearance(section.getByRole('status'), section.getByRole('button'));
  const retry = site.holdNext('newsletter');
  await section.getByRole('button').click();
  await retry.requested;
  await retry.release({ json: { available: true } });
  const email = section.locator('input[type=email]');
  const consent = section.getByRole('checkbox');
  await email.fill('reader@example.test');
  await consent.check();
  let submits = 0;
  await page.route(new URL('/api/newsletter', baseURL).href, async (route) => {
    expect(route.request().method()).toBe('POST');
    submits++;
    await route.fulfill({ status: 202, json: { accepted: submits === 1 ? 'false' : true } });
  });
  await section.getByRole('button', { name: /Assinar/ }).click();
  await expect(section.locator('[aria-live]')).toContainText(
    'Ainda não foi possível confirmar o pedido.',
  );
  await expect(email).toHaveValue('reader@example.test');
  await expect(consent).toBeChecked();
  expect(submits).toBe(1);
  await section.getByRole('button', { name: /Assinar/ }).click();
  await expect(section.getByRole('status')).toContainText('Pedido recebido.');
  await expect(section.locator('form')).toHaveCount(0);
  expect(submits).toBe(2);
});

test('translates the book retry without repeating the request until Enter', async ({
  page,
  site,
}) => {
  site.failNext('books');
  await page.goto('/sanaka-loka');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('A órbita dos livros se desfez por um instante.');
  await expect(alert.getByRole('button', { name: 'Tentar reunir os volumes' })).toBeVisible();
  await expectReady(page);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(alert).toContainText("The books' orbit came apart for a moment.");
  const retry = alert.getByRole('button', { name: 'Gather the volumes again' });
  await expect(retry).toBeVisible();
  expect(site.count('books')).toBe(1);
  await retry.press('Enter');
  await expect(page.getByRole('link', { name: /Volume de teste/ })).toBeVisible();
  await expect(alert).toHaveCount(0);
  expect(site.count('books')).toBe(2);
});

test('keeps the book pagination action when the next page fails', async ({ page, site }) => {
  const first = site.holdNext('books');
  await page.goto('/sanaka-loka');
  await first.requested;
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-expose-headers': 'X-WP-Total, X-WP-TotalPages',
    'X-WP-Total': '13',
    'X-WP-TotalPages': '2',
  };
  await first.release({
    headers,
    json: Array.from({ length: 12 }, (_, i) => ({
      ...books[0],
      id: 800 + i,
      slug: 'book-' + i,
    })),
  });
  const items = page.locator('#sanakaverse-books li');
  await expect(items).toHaveCount(12);
  await expectReady(page);
  site.failNext('books');
  const button = page.getByRole('button', { name: 'Carregar mais livros' });
  await button.press('Enter');
  const retry = page.getByRole('button', { name: 'Tentar novamente' });
  await expectRetryAppearance(page.getByRole('alert'), retry);
  await expect(retry).toHaveAttribute('aria-controls', 'sanakaverse-books');
  await expect(items).toHaveCount(12);
  const next = site.holdNext('books');
  await retry.press('Enter');
  await next.requested;
  await next.release({ headers, json: books });
  await expect(items).toHaveCount(13);
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(site.count('books')).toBe(3);
});

test('retries the obolo count with a read and leaves the offer to the reader', async ({
  page,
  site,
  baseURL,
}) => {
  const methods: string[] = [];
  await page.route('**/sanaka/v1/obolos/nandini', async (route) => {
    methods.push(route.request().method());
    await route.fulfill({
      status: methods.length === 1 ? 503 : 200,
      headers: { 'access-control-allow-origin': '*' },
      json: { characterSlug: 'nandini', total: 4 },
    });
  });
  const post = site.holdNext('article');
  await page.goto('/posts/' + article.slug);
  await post.requested;
  await post.release({
    json: [
      {
        ...article,
        sanaka_character_slug: 'nandini',
        sanaka_character_name: 'Nandinī',
        sanaka_obolo_front: new URL('/images/posts/temple/hamsa.svg', baseURL).href,
      },
    ],
  });
  await expectReady(page);
  await page.locator('sanaka-obolo-widget button:visible').click();
  const dialog = page.getByRole('dialog');
  const retry = dialog.getByRole('button', { name: 'Tentar novamente' });
  await expectRetryAppearance(dialog.locator('#obolo-dialog-status'), retry);
  await retry.click();
  await expect(dialog.getByRole('button', { name: 'Ofertar um óbolo' })).toBeEnabled();
  expect(methods).toEqual(['GET', 'GET']);
});
