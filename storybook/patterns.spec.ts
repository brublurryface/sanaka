import { AxeBuilder } from '@axe-core/playwright';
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
  await openExample(page, 'controles-busca--joined');
  const input = page.getByRole('searchbox');
  const clear = page.getByRole('button', { name: 'Limpar busca' });
  await expectSearchAppearance(input, clear);
  await clear.click();
  await expect(input).toBeFocused();
  await expect(input).toBeEmpty();
  await input.fill('Marte');
  await page.locator('button[type=submit]').click();
  await expect(page.getByRole('status')).toContainText('Marte');
  expect(calls).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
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

test('validates an email and completes a local submit without navigation', async ({ page }) => {
  await openExample(page, 'controles-campo-de-formulario--default');
  const email = page.getByRole('textbox');
  await email.fill('a@');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('a@example.test');
  await expect(email).toHaveAttribute('aria-invalid', 'false');
  await openExample(page, 'controles-envio--default');
  const submit = page.locator('button[type=submit]');
  await submit.click();
  await expect(submit).toBeDisabled();
  await page.getByRole('button', { name: 'Concluir simulação' }).click();
  await expect(submit).toBeEnabled();
  await expect(page.getByRole('status')).toContainText('Envios simulados · 1');
});

test('keeps number input, step buttons and output in sync, including empty and zero', async ({
  page,
}) => {
  await openExample(page, 'controles-numero--default');
  const field = page.getByRole('spinbutton');
  await field.fill('2');
  await field.press('ArrowDown');
  await expect(page.getByRole('status')).toContainText('· 1');
  await page.locator('app-study-number-field button').first().click();
  await expect(field).toHaveValue('2');
  await field.fill('');
  await expect(page.getByRole('status')).toContainText('Sem número');
  await page.getByText('Zerar', { exact: true }).click();
  await expect(field).toHaveValue('0');
});

test('selects one equally sized tile without shifting its neighbours', async ({ page }) => {
  await openExample(page, 'dados-grade--default');
  const buttons = page.locator('.matrix-study-tile-grid button');
  await expect(buttons).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
  const sizes = () =>
    buttons.evaluateAll((items) => items.map((item) => [item.clientWidth, item.clientHeight]));
  const initial = await sizes();
  const lines = await buttons.locator('strong').evaluateAll((names) =>
    names.map((name) => {
      const range = document.createRange();
      range.selectNodeContents(name);
      return range.getClientRects().length;
    }),
  );
  expect(lines).toEqual([1, 1, 1, 1]);
  expect(new Set(initial.map((size) => size.join(','))).size).toBe(1);
  await buttons.first().click();
  await buttons.nth(2).press('Enter');
  await expect(page.locator('[aria-pressed="true"]')).toHaveText(/Jade/);
  await expect(page.getByRole('status')).toContainText('Jade');
  expect(await sizes()).toEqual(initial);
});

test('advances the projected activity and restarts the active step', async ({ page }) => {
  await openExample(page, 'navegacao-etapas--default');
  const next = page.locator('.study-lesson-footer button').first();
  await expect(next).toBeDisabled();
  await page.getByText('Concluir etapa', { exact: true }).click();
  await next.click();
  await expect(page.locator('[aria-current="step"]')).toContainText('Ordenar');
  await page.getByText('Concluir etapa', { exact: true }).click();
  await page.locator('.study-lesson-footer button').last().click();
  await expect(next).toBeDisabled();
});

test('compares adjacent versions and resets the history', async ({ page }) => {
  await openExample(page, 'dados-historico--default');
  await page.locator('.study-playback button').click();
  await expect(page.getByRole('status')).toContainText('Em revisão');
  await page.locator('.study-technical > summary').click();
  await page.locator('.study-snapshots summary').click();
  await expect(page.locator('.study-snapshots')).toContainText('Rascunho');
  await expect(page.locator('.study-snapshots')).toContainText('Em revisão');
  await page.getByRole('button', { name: 'Voltar ao início' }).click();
  await expect(page.getByRole('status')).toContainText('Rascunho');
});

test('highlights TypeScript directly on each slide', async ({ page }) => {
  await openExample(page, 'dados-codigo--default');
  const active = page.locator('pre[aria-hidden="false"]');
  await expect(active).toContainText('readObolo');
  await expect(active.locator('.token-type').first()).toHaveCSS('color', 'rgb(78, 201, 176)');
  await expect(active.locator('.token-comment').first()).toHaveCSS('color', 'rgb(135, 173, 116)');
  for (const name of ['nestedDuplicateSteps', 'setDuplicateSteps', 'readObolo']) {
    await page.locator('.code-window__navigation button').last().click();
    await expect(active).toContainText(name);
    await expect(active.locator('.token-keyword').first()).toHaveCSS('color', 'rgb(197, 134, 192)');
  }
});

test('switches the introduction and intercepts the return link', async ({ page }) => {
  await openExample(page, 'editorial-experimento--default');
  const url = page.url();
  await page.locator('.sanaka-editorial-action').click();
  await expect(page.locator('#sample')).toBeFocused();
  await page.locator('#sample').click();
  await expect(page.locator('#sample-title')).toContainText('para o universo');
  await page.locator('.sanaka-editorial-back').click();
  await expect(page.getByRole('status')).toContainText('/matrix');
  expect(page.url()).toBe(url);
});

test('swaps projected content while preserving study state and check execution', async ({
  page,
}) => {
  await openExample(page, 'composicoes-estudo--default');
  await page.getByText('Mostrar lista', { exact: true }).click();
  await expect(page.locator('#activity ol li')).toHaveCount(3);
  await page.getByRole('button', { name: 'Trocar atividade' }).click();
  await page.getByRole('spinbutton').fill('1');
  await expect(page.locator('output')).toHaveText('Quartzo');
  await page.locator('#study-tests summary').first().click();
  await page.locator('#study-tests button').first().click();
  await expect(page.locator('.study-checks li').first()).toBeVisible();
});
