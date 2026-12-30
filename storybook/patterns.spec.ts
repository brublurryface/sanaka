import { AxeBuilder } from '@axe-core/playwright';
import { MATRIX_EXPERIMENTS } from '../src/app/pages/matrix/matrix-experiments';
import { matrixStories } from './matrix-stories';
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
async function checkAccessibility(page: Page) {
  // A troca do trecho de código usa uma transição de opacidade.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished),
    );
  });
  const { violations } = await new AxeBuilder({ page })
    .include('#storybook-root')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
}

for (const [id, selectors] of Object.entries(patterns)) {
  test('renders the registered design system patterns in ' + id, async ({ page }) => {
    await openExample(page, id);
    if (matrixStories.has(id) || id === 'matrix-catalogo--default') {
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
    await checkAccessibility(page);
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

for (const [story, state] of [
  ['loading', 'loading'],
  ['success', 'success'],
  ['recovery', 'error'],
]) {
  test('previews the isolated portal in ' + state, async ({ page }) => {
    const requests: string[] = [];
    await page.route('https://**/*', (route) => {
      requests.push(route.request().url());
      return route.abort();
    });
    await openExample(page, 'matrix-portal--' + story);
    await expect(page.locator('.portal--' + state)).toBeVisible();
    if (state === 'loading')
      await expect(page.locator('.portal')).toHaveAttribute('aria-busy', 'true');
    if (state === 'error') {
      const notice = page.getByRole('alert');
      await expect(notice).toHaveCount(1);
      await expect(page.locator('.portal-announcement')).toHaveText('');
      await page.locator('#image-query').fill('consulta diferente');
      await checkAccessibility(page);
      await notice.getByRole('button').click();
      await expect(notice).toHaveCount(0);
      await expect(page.locator('#image-query')).toHaveValue('Orion nebula');
    }
    if (state !== 'loading') {
      await expect(page.locator('.portal--success .portal__image--ready')).toBeVisible();
      await expect(page.locator('.image-caption h3')).toHaveText('Constelação de Sanaka');
    }
    await checkAccessibility(page);
    expect(requests).toEqual([]);
  });
}

test('documents resolved control tokens without clipping their names', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openExample(page, 'fundamentos-controles--default');
  const tokens = page.locator('app-control-tokens dt');
  for (const name of ['control-border', 'search-focus-shadow', 'select-height', 'form-height']) {
    const term = tokens.filter({ hasText: '--sanaka-' + name });
    await expect(term).toBeVisible();
    const value = await term.evaluate((node) =>
      getComputedStyle(document.documentElement).getPropertyValue(node.textContent!.trim()).trim(),
    );
    expect(value).not.toBe('');
    await expect(term.locator('xpath=following-sibling::dd')).toHaveText(value);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('selects each loading scene with a visible preview and one live indicator', async ({
  page,
}) => {
  await openExample(page, 'avisos-carregamento--default');
  const gallery = page.locator('app-loading-gallery');
  const indicator = gallery.locator('app-loading-indicator');
  const choices = gallery.getByRole('button');
  await expect(choices).toHaveCount(5);
  for (const variant of ['nandini', 'samvit', 'maninaga', 'sabala', 'vasuki']) {
    const choice = choices.filter({
      has: page.locator('img[src="/loadings/' + variant + '/poster.png"]'),
    });
    await expect
      .poll(() => choice.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await choice.press('Enter');
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(indicator).toHaveAttribute('data-variant', variant);
    await expect(indicator.locator('.loading-stage')).toBeVisible();
    const image =
      variant === 'sabala'
        ? indicator.frameLocator('iframe').locator('img.sabala:visible')
        : indicator.locator('picture img');
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test('shows number changes and clears the value in isolation', async ({ page }) => {
  await openExample(page, 'matrix-pecas--number-field');
  const field = page.getByRole('spinbutton');
  await expect(page.locator('[first]')).toContainText('Moeda encontrada: Saṃvit');
  await expect(page.locator('[second]')).toContainText('Quantidade inválida');
  await field.press('ArrowUp');
  await expect(page.locator('[first]')).toContainText('Moeda encontrada: Mors');
  await expect(page.locator('[second]')).toContainText('3 créditos.');
  await field.fill('9');
  await expect(page.locator('[first]')).toContainText('Não existe');
  await expect(page.locator('[second]')).toContainText('Estoque insuficiente');
  await field.clear();
  await expect(page.locator('output')).toContainText('campo vazio');
});

test('renders the reply emitted by the child', async ({ page }) => {
  await openExample(page, 'matrix-pecas--reply');
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await page.locator('#draft').fill('Outra');
  await expect(page.locator('[first]')).toHaveText('Outra');
  await expect(page.locator('[second]')).toHaveText('Olá, Matrix');
  await page.getByRole('button', { name: 'Contar os caracteres' }).click();
  await expect(page.locator('p[role=status]').first()).toContainText('11 caracteres');
});

test('keeps the code slide in sync with the guide', async ({ page }) => {
  await openExample(page, 'matrix-pecas--reply');
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.locator('.code-window__bar strong')).toHaveText('message-node.ts');
  await page.locator('app-matrix-flow-guide button').click();
  await expect(page.locator('.code-window__bar strong')).toHaveText('matrix.ts');
});

test('updates the REST preview without sending a request', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('images-api.nasa.gov')) requests.push(request.url());
  });
  await openExample(page, 'matrix-pecas--inspector');
  await page.getByRole('searchbox').fill('Moon');
  await expect(page.locator('.request-inspector__url')).toContainText('q=Moon');
  await page.getByRole('button', { name: 'Inspecionar identificador' }).click();
  await expect(page.locator('.request-inspector__url')).toContainText('nasa_id=Moon');
  expect(requests).toEqual([]);
});

test('lists the interactive examples first and opens cards inside Storybook', async ({
  page,
  request,
}) => {
  const { entries } = await (await request.get('/index.json')).json();
  expect(Object.keys(entries).find((id) => id.startsWith('matrix-'))).toBe(
    'matrix-pecas--number-field',
  );
  await page.goto('/?path=/story/matrix-catalogo--default');
  const preview = page.frameLocator('#storybook-preview-iframe');
  await preview.locator('a.featured-experiment[href="/matrix/components"]').click();
  await expect(page).toHaveURL(/path=\/story\/matrix-components--default/);
  await expect(preview.locator('#parent-message')).toBeAttached();
});

test('compares the same move under both rules', async ({ page }) => {
  await openExample(page, 'matrix-pecas--game');
  await page.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Spock' }).click();
  await expect(page.locator('[first]')).toContainText('inválida');
  await expect(page.locator('[second]')).toContainText('Kālikā vence');
});
test('compares queue and stack and restarts on amount change', async ({ page }) => {
  await openExample(page, 'matrix-pecas--delivery');
  await page.getByRole('button', { name: 'Retirar um pacote' }).click();
  await expect(page.locator('[first]')).toContainText('Saída: A');
  await expect(page.locator('[second]')).toContainText('Saída: C');
  await page.getByRole('spinbutton').fill('5');
  await expect(page.locator('[second]')).toContainText('Próximo: E');
});

for (const [example, expected] of Object.entries({
  'number-field': 'Estoque insuficiente',
  delivery: 'C → B → A',
  game: 'Kālikā vence',
  reply: 'Olá, Matrix',
  inspector: 'nasa_id = AS11-40-5903',
})) {
  test('runs and restarts the guided comparison for ' + example, async ({ page }) => {
    await openExample(page, 'matrix-pecas--' + example);
    const next = page.locator('app-comparison .actions button');
    const count = example === 'number-field' ? 4 : 3;
    for (let i = 1; i <= count; i++) {
      await expect(next).toContainText('Passo ' + i + ' de ' + count);
      await next.click();
    }
    await expect(next).toHaveText('Recomeçar demonstração');
    await expect(page.locator('[second]')).toContainText(expected);
    if (example === 'reply')
      await expect(page.locator('p[role=status]').first()).toContainText('Olá, Matrix');
    await next.click();
    await expect(next).toContainText('Passo 2');
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1);
  });
}

test('keeps the retry example dark and wide controls inside the docs viewport', async ({
  page,
}) => {
  await page.goto('/iframe.html?viewMode=docs&id=avisos-retentativa--docs');
  await expect(page.locator('.docblock-argstable').first()).toBeVisible();
  await expect(page.locator('.docs-story').first()).toHaveCSS(
    'background-color',
    'rgb(13, 17, 23)',
  );
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(1);
});
