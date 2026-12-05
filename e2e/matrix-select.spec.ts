import type { Locator, Page } from '@playwright/test';

import { expectReady } from './support/assertions';
import { expect, test } from './support/site';

async function chooseFromPanel(page: Page, field: Locator, name: string, key: 'Home' | 'End') {
  await field.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await field.focus();
  await field.press('Enter');

  const panel = page.getByRole('listbox');
  await expect(panel).toBeVisible();
  await expect(field).toHaveCSS('outline-width', '2px');
  await expect(panel).toHaveCSS('background-color', 'rgb(13, 17, 23)');
  await expect(panel).toHaveCSS('border-inline-start', '2px solid rgb(237, 201, 120)');
  await expect
    .poll(async () => {
      const control = await field.boundingBox();
      const dropdown = await panel.boundingBox();
      if (!control || !dropdown) return Infinity;
      return Math.max(Math.abs(control.x - dropdown.x), Math.abs(control.width - dropdown.width));
    })
    .toBeLessThan(1);

  const option = panel.getByRole('option', { name, exact: true });
  await page.keyboard.press(key);
  await expect(option).toHaveCSS('background-color', 'rgb(237, 201, 120)');
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(field).toBeFocused();
  await expect(field).toHaveText(name);
}

test('selects both game moves with the shared dropdown and preserves the invalid scenario', async ({
  page,
}) => {
  await page.goto('/matrix/jogo');
  await expectReady(page);

  const player = page.getByRole('combobox', { name: 'Gesto de Kālikā', exact: true });
  const opponent = page.getByRole('combobox', { name: 'Gesto de Mors', exact: true });
  await page.getByText('Gesto de Kālikā', { exact: true }).click();
  await expect(player).toBeFocused();
  await chooseFromPanel(page, player, 'Tesoura', 'End');
  await chooseFromPanel(page, opponent, 'Pedra', 'Home');
  await page.getByRole('button', { name: 'Jogar rodada', exact: true }).click();
  await expect(page.getByText('Mors vence', { exact: true })).toBeVisible();

  await page.getByText('Testar uma situação pronta (opcional)', { exact: true }).click();
  await page.getByRole('button', { name: 'Testar entrada inválida' }).click();
  await expect(player).toHaveText('Entrada inválida: banana');
  await chooseFromPanel(page, player, 'Tesoura', 'End');
});

test('selects the bakery product and disables it while the order awaits a response', async ({
  page,
}) => {
  await page.goto('/matrix/padaria');
  await expectReady(page);
  await page.getByRole('button', { name: '2 Criar um pedido', exact: true }).click();

  const product = page.getByRole('combobox', { name: 'Produto', exact: true });
  await chooseFromPanel(page, product, 'Bolo', 'End');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(product).toBeDisabled();
  await page.getByRole('button', { name: 'Receber resposta' }).click();
  await expect(product).toBeEnabled();
  await expect(page.getByText('Pedido order-1 · 2 unidades · 10 créditos fictícios')).toBeVisible();
});
