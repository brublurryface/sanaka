import { expectSearchAppearance } from '../testing/search-appearance';
import type { Locator, Page } from '@playwright/test';

import { expectRetryFocus, expectRetryNotice } from '../testing/retry-appearance';
import { article } from './fixtures/wordpress';
import { expectReady } from './support/assertions';
import { expect, type Site, test } from './support/site';

const archiveHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Expose-Headers': 'X-WP-Total, X-WP-TotalPages',
  'X-WP-Total': '21',
  'X-WP-TotalPages': '2',
};

async function openTwoPageArchive(page: Page, site: Site, path: string): Promise<void> {
  const archive = site.holdNext('archive');
  await page.goto(path);
  await archive.requested;
  await archive.release({
    json: Array.from({ length: 20 }, (_, index) => ({
      ...article,
      id: article.id + index,
      slug: `fixture-${index + 1}`,
    })),
    headers: archiveHeaders,
  });
  await expectReady(page);
}

async function expectVisibleFocus(control: Locator): Promise<void> {
  await expect(control).toBeFocused();
  await expect(control).toHaveCSS('outline-style', 'solid');
  await expect(control).toHaveCSS('outline-color', 'rgb(237, 201, 120)');
  await expect(control).toHaveCSS('outline-width', '2px');
  await expectUnclippedFocus(control);
}

async function expectVisibleRetryFocus(control: Locator): Promise<void> {
  await expectRetryFocus(control);
  await expectUnclippedFocus(control);
}

async function expectUnclippedFocus(control: Locator): Promise<void> {
  await expect
    .poll(() =>
      control.evaluate((element) => {
        const { top, bottom, left, right } = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const outlineEdge = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
        const headerBottom =
          document.querySelector('.app-header')?.getBoundingClientRect().bottom ?? 0;
        return {
          aboveHeader: top - outlineEdge < headerBottom,
          belowViewport: bottom + outlineEdge > window.innerHeight,
          beyondLeftEdge: left - outlineEdge < 0,
          beyondRightEdge: right + outlineEdge > document.documentElement.clientWidth,
        };
      }),
    )
    .toEqual({
      aboveHeader: false,
      belowViewport: false,
      beyondLeftEdge: false,
      beyondRightEdge: false,
    });
}

test('skips the empty clear control and returns focus to the search after clearing', async ({
  page,
}) => {
  await page.goto('/posts?category=estudos');
  await expectReady(page);
  const search = page.getByRole('searchbox', { name: 'Buscar nas publicações' });
  const clear = page.getByRole('button', { name: 'Limpar busca' });
  const category = page.getByLabel('Categoria', { exact: true });

  await search.focus();
  await page.keyboard.press('Tab');
  await expect(category).toBeFocused();
  await expect(clear).toHaveCount(0);
  await page.keyboard.press('Shift+Tab');
  await expectVisibleFocus(search);
  await expect(search).toHaveCSS('outline-offset', '-2px');
  await page.keyboard.type('leitura');
  await page.keyboard.press('Tab');
  await expectVisibleFocus(clear);
  await expectSearchAppearance(search, clear);
  await expect(clear).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(search).toHaveValue('');
  await expectVisibleFocus(search);
  await page.keyboard.press('Tab');
  await expect(category).toBeFocused();
});

test('opens a dark category panel aligned to the control and selects by keyboard', async ({
  page,
}) => {
  await page.goto('/posts');
  await expectReady(page);
  const category = page.getByRole('combobox', { name: 'Categoria', exact: true });
  const subcategory = page.getByRole('combobox', { name: 'Subcategoria', exact: true });
  await expect(subcategory).toBeDisabled();
  await page.locator('#posts-subcategory-label').click();
  await expect(subcategory).not.toBeFocused();
  await category.evaluate((field) =>
    field.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await page.locator('#posts-category-label').click();
  await expect(category).toBeFocused();
  await category.press('Enter');

  const panel = page.getByRole('listbox');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS('background-color', 'rgb(13, 17, 23)');
  await expect(category).toHaveCSS('outline-width', '2px');
  await expect(panel).toHaveCSS('border-left-color', 'rgb(237, 201, 120)');
  await expect(panel).toHaveCSS('border-left-width', '2px');
  await expect(panel).toHaveCSS('border-right-width', '2px');
  await expect(panel).toHaveCSS('border-bottom-width', '2px');
  await expect(panel).toHaveCSS('border-top-width', '0px');
  await expect
    .poll(async () => {
      const field = await category.boundingBox();
      const list = await panel.boundingBox();
      return field && list
        ? Math.max(Math.abs(field.x - list.x), Math.abs(field.width - list.width))
        : Infinity;
    })
    .toBeLessThan(1);

  const studies = panel.getByRole('option', { name: 'Estudos' });
  await page.keyboard.press('End');
  await expect(studies).toHaveCSS('background-color', 'rgb(237, 201, 120)');
  await expect(studies).toHaveCSS('color', 'rgb(13, 17, 23)');
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(category).toBeFocused();
  await expect(category).toHaveText('Estudos');
  await expect(subcategory).toBeEnabled();
  await page.locator('#posts-subcategory-label').click();
  await expect(subcategory).toBeFocused();
  await subcategory.press('Enter');
  await expect(panel.getByRole('option', { name: 'Reflexões' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(subcategory).toBeFocused();

  await category.evaluate((field) => {
    window.scrollBy({
      top: field.getBoundingClientRect().bottom - window.innerHeight + 16,
      behavior: 'instant',
    });
  });
  await category.press('Enter');
  await expect(panel).toHaveCSS('border-top-width', '2px');
  await expect(panel).toHaveCSS('border-bottom-width', '0px');
  await expect(panel).toHaveCSS('border-top-left-radius', '0px');
  await page.keyboard.press('Escape');
  await expect(category).toBeFocused();
});

test('distinguishes keyboard focus from selection and skips disabled pagination', async ({
  isMobile,
  page,
  site,
}) => {
  // A largura CSS de 320 px corresponde a 1280 px com zoom de 400%.
  await page.setViewportSize({ width: 320, height: 580 });
  await openTwoPageArchive(page, site, '/posts/paged/1?category=estudos');

  const paged = page.getByRole('button', { name: 'Por páginas' });
  const continuous = page.getByRole('button', { name: 'Contínua' });
  const subcategory = page.getByLabel('Subcategoria');
  const remove = page.getByRole('button', { name: 'Retirar filtro Estudos' });
  const clearFilters = page.getByRole('button', { name: 'Limpar filtros' });
  await expect(paged).toHaveAttribute('aria-pressed', 'true');
  await expect(paged).toHaveCSS('outline-style', 'none');
  await page.getByLabel('Categoria', { exact: true }).focus();
  await page.keyboard.press('Tab');
  await expectVisibleFocus(subcategory);
  for (const control of [remove, clearFilters]) {
    // O Tab recebe uma caixa que já está visível no limite inferior da janela.
    await control.evaluate((element) => {
      window.scrollBy({
        top: Math.ceil(element.getBoundingClientRect().bottom - window.innerHeight),
        behavior: 'instant',
      });
    });
    await page.keyboard.press('Tab');
    await expectVisibleFocus(control);
  }
  for (const control of [continuous, paged]) {
    await page.keyboard.press('Tab');
    await expectVisibleFocus(control);
  }
  await page.keyboard.press('Shift+Tab');
  await expectVisibleFocus(continuous);
  await expect(paged).toHaveAttribute('aria-pressed', 'true');
  if (!isMobile) {
    await expect
      .poll(async () => {
        const box = await paged.boundingBox();
        if (!box) return false;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        return paged.evaluate((element) => element.matches(':hover'));
      })
      .toBe(true);
  }
  await expect(paged).toHaveCSS('outline-style', 'none');
  await expectVisibleFocus(continuous);

  const pagination = page.getByRole('navigation', { name: 'Paginação das publicações' });
  const next = pagination.getByRole('button', { name: 'Próxima' });
  const active = pagination.getByRole('button', { name: 'Ir para a página 1' });
  const second = pagination.getByRole('button', { name: 'Ir para a página 2' });
  await expect(pagination.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  await expect(active).toHaveAttribute('aria-current', 'page');
  await next.focus();
  await page.keyboard.press('Shift+Tab');
  await expectVisibleFocus(second);
  await page.keyboard.press('Shift+Tab');
  await expectVisibleFocus(active);
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: article.title.rendered }).last()).toBeFocused();
});

test('shows a visible keyboard focus on the archive retry', async ({ page, site }) => {
  site.failNext('archive');
  await page.goto('/posts');
  await expectReady(page);
  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'Não foi possível carregar as publicações' });
  await expect(alert).toBeVisible();
  await page.getByRole('button', { name: 'Por páginas' }).focus();
  await page.keyboard.press('Tab');
  await expectVisibleRetryFocus(alert.getByRole('button', { name: 'Tentar novamente' }));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: article.title.rendered })).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test('shows keyboard focus on load more and its retry after a failed request', async ({
  page,
  site,
}) => {
  await openTwoPageArchive(page, site, '/posts');
  const lastPost = page.getByRole('link', { name: article.title.rendered }).last();
  await lastPost.focus();
  await page.keyboard.press('Tab');
  await expectVisibleFocus(page.getByRole('button', { name: 'Carregar mais' }));

  site.failNext('archive');
  await page.keyboard.press('Enter');

  const alert = page
    .getByRole('alert')
    .filter({ hasText: 'Não foi possível carregar mais publicações' });
  await expectRetryNotice(alert, 'start');
  await lastPost.focus();
  await page.keyboard.press('Tab');
  await expectVisibleRetryFocus(alert.getByRole('button', { name: 'Tentar novamente' }));
  const retry = site.holdNext('archive');
  await page.keyboard.press('Enter');
  await retry.requested;
  await retry.release({
    json: [{ ...article, id: article.id + 20 }],
    headers: archiveHeaders,
  });
  await expect(alert).toHaveCount(0);
  await expect(page.getByRole('link', { name: article.title.rendered })).toHaveCount(21);
});
