import { MATRIX_EXPERIMENTS } from '../src/app/pages/matrix/matrix-experiments';
import {
  checkBakeryOrder,
  checkDeliveryQueue,
  checkGameRound,
} from '../testing/matrix-interactions';
import { expectSearchAppearance } from '../testing/search-appearance';
import { expect, test, type Page } from '@playwright/test';
import patterns from './patterns.json';

async function openExample(page: Page, id: string) {
  await page.goto('/iframe.html?viewMode=story&id=' + id);
  await expect(page.locator('#storybook-root')).not.toBeEmpty();
}
// Óbolos e Portal REST mantêm os endereços originais do Storybook.
const matrixStories = new Map(
  MATRIX_EXPERIMENTS.filter((item) => item.status === 'available').map((item) => {
    const slug = item.id === 'obolos' ? 'estudos' : item.id === 'rest-api' ? 'portal' : item.id;
    return ['matrix-' + slug + '--default', item] as const;
  }),
);

for (const [id, selectors] of Object.entries(patterns)) {
  test('renders the registered design system patterns in ' + id, async ({ page }) => {
    await openExample(page, id);
    if (id.startsWith('matrix-')) {
      const experiment = matrixStories.get(id);
      const artwork = page.locator('.sanaka-atmosphere-hero__image');
      await expect(artwork).toBeVisible();
      if (experiment)
        await expect(artwork).toHaveAttribute(
          'src',
          new RegExp('/images/matrix/' + experiment.id + '/'),
        );
      await expect
        .poll(() => artwork.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
    }
    for (const selector of selectors)
      await expect(page.locator('#storybook-root').locator(selector).first()).toBeAttached();
  });
}

test('clears the search with the keyboard and restores focus', async ({ page }) => {
  await openExample(page, 'controles-busca--default');
  const input = page.getByRole('searchbox');
  const clear = page.getByRole('button', { name: 'Limpar busca' });
  await expect(clear).toBeVisible();
  await expectSearchAppearance(input, clear);
  await clear.focus();
  await page.keyboard.press('Enter');
  await expect(input).toBeEmpty();
  await expect(input).toBeFocused();
  await expect(clear).toBeHidden();
  await input.fill('Lua');
  await expect(clear).toBeVisible();
});

test('shows the joined search without contacting NASA or spilling outside the screen', async ({
  page,
}) => {
  const calls: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('nasa.gov')) calls.push(req.url());
  });
  await page.setViewportSize({ width: 390, height: 780 });
  await openExample(page, 'matrix-portal--default');
  const input = page.locator('#image-query');
  const clear = page.getByRole('button', { name: 'Limpar busca' });
  await expectSearchAppearance(input, clear);
  await clear.click();
  await expect(input).toBeFocused();
  await expect(input).toBeEmpty();
  await input.fill('Marte');
  await page.locator('.portal-controls__submit').click();
  await expect(page.locator('.portal--empty')).toBeVisible();
  expect(calls).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('keeps the selected coin, number, explanation and history together', async ({ page }) => {
  await openExample(page, 'matrix-estudos--default');
  const field = page.locator('#obolo-index');
  await page.getByRole('button', { name: 'Aumentar valor' }).click();
  await expect(field).toHaveValue('1');
  const selection = page.locator('.matrix-study-tile-grid button[aria-pressed=true]');
  await expect(selection).toContainText('mors');
  await expect(page.locator('.study-feedback')).toContainText('mors');
  await page.locator('.study-technical > summary').click();
  await page.locator('.study-snapshots > summary').click();
  await expect(page.locator('.study-state-comparison')).toBeVisible();
  await expect(page.locator('#study-code app-study-source-code code').first()).not.toBeEmpty();
  const step = page.locator('.study-journey button').nth(1);
  await step.click();
  await expect(step).toHaveAttribute('aria-current', 'step');
});

test('reviews consent in memory without persisting a choice', async ({ page }) => {
  await openExample(page, 'avisos-cookies--default');
  const trigger = page.locator('.analytics-preferences-trigger');
  const decline = page.getByRole('button', { name: 'Recusar análise' });
  await decline.click();
  await expect(trigger.locator('img')).toHaveJSProperty('complete', true);
  expect(
    await trigger.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await trigger.click();
  await expect(decline).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.reload();
  await expect(decline).toBeVisible();
});

test('renders a loading poster with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openExample(page, 'avisos-carregamento--default');
  const indicator = page.locator('app-loading-indicator');
  await expect(indicator).toHaveAttribute('role', 'status');
  await expect(indicator).toContainText('Carregando publicações');
  await expect
    .poll(() =>
      indicator
        .locator('img')
        .first()
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
});

test('changes the theme while preserving form validation and geometry', async ({ page }) => {
  const colors = [];
  for (const variant of ['default', 'original']) {
    await openExample(page, 'fundamentos-portabilidade--' + variant);
    const email = page.getByRole('textbox', { name: 'E-mail' });
    const submit = page.getByRole('button', { name: 'Simular inscrição' });
    await email.fill('x@local');
    await submit.click();
    await expect(email).toHaveAccessibleDescription('Informe um e-mail válido.');
    await expect(email).toHaveCSS('min-height', '52px');
    colors.push(await email.evaluate((element) => getComputedStyle(element).backgroundColor));
    await email.fill('luz@example.test');
    await submit.click();
    await expect(page.getByRole('status')).toContainText('Inscrição simulada');
  }
  expect(colors[0]).not.toBe(colors[1]);
});

test('covers every published Matrix route and keeps planned cards out of navigation', async ({
  page,
}) => {
  await openExample(page, 'matrix-catalogo--default');
  const links = page.locator('a.featured-experiment');
  await expect(links).toHaveCount(matrixStories.size);
  for (const [index, [id, experiment]] of [...matrixStories].entries()) {
    expect(patterns).toHaveProperty(id);
    const card = links.nth(index);
    await expect(card).toBeVisible();
    await expect(card).toHaveJSProperty('href', new URL(String(experiment.route), page.url()).href);
  }
  await expect(page.locator('.upcoming-list li')).toHaveCount(
    MATRIX_EXPERIMENTS.filter((item) => item.status === 'planned').length,
  );
  await expect(page.locator('.upcoming-list a')).toHaveCount(0);
});

test('sends a message and receives a reply in the component example', async ({ page }) => {
  await openExample(page, 'matrix-components--default');
  await page.locator('#parent-message').fill('Olá, Matrix');
  await page.locator('.message-control button').click();
  await expect(page.locator('.received-value strong')).toContainText('Olá, Matrix');
  await page.locator('.reply-options button').first().click();
  await expect(page.locator('.return-panel--active strong')).toBeVisible();
});

for (const [id, check] of Object.entries({
  jogo: checkGameRound,
  entregas: checkDeliveryQueue,
  padaria: checkBakeryOrder,
})) {
  test('shares the production interaction contract for ' + id, async ({ page }) => {
    await openExample(page, 'matrix-' + id + '--default');
    await check(page);
  });
}
