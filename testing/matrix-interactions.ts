import { expect, type Locator, type Page } from '@playwright/test';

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

export async function checkGameRound(page: Page) {
  const player = page.getByRole('combobox', { name: 'Gesto de Kālikā', exact: true });
  const opponent = page.getByRole('combobox', { name: 'Gesto de Mors', exact: true });
  await expect(player).toHaveText('Pedra');
  await expect(opponent).toHaveText('Tesoura');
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
}

export async function checkBakeryOrder(page: Page) {
  await page.getByRole('button', { name: '2 Criar um pedido', exact: true }).click();

  const product = page.getByRole('combobox', { name: 'Produto', exact: true });
  await expect(product).toHaveText('Pão');
  await chooseFromPanel(page, product, 'Bolo', 'End');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(product).toBeDisabled();
  await page.getByRole('button', { name: 'Receber resposta' }).click();
  await expect(product).toBeEnabled();
  await expect(page.getByText('Pedido order-1 · 2 unidades · 10 créditos fictícios')).toBeVisible();
}

export async function checkDeliveryQueue(page: Page) {
  const queue = page.locator('.matrix-study-tile-grid');
  const parcels = queue.locator('.matrix-study-tile-grid__tile');
  await expect(parcels).toHaveCount(3);
  await expect(parcels.first()).toContainText('Próxima a sair');
  await expect(parcels.first()).toHaveCSS('background-color', 'rgb(29, 36, 48)');
  await expect(parcels.nth(1)).toHaveCSS('background-color', 'rgb(22, 27, 34)');
  const sizes = await parcels.evaluateAll((tiles) =>
    tiles.map((tile) => {
      const { width, height } = tile.getBoundingClientRect();
      return `${width},${height}`;
    }),
  );
  expect(new Set(sizes).size).toBe(1);

  const nextName = await parcels.nth(1).locator('strong').innerText();
  const remove = page.getByRole('button', { name: 'Retirar próxima encomenda', exact: true });
  await remove.click();
  await expect(parcels).toHaveCount(2);
  await expect(parcels.first().locator('strong')).toHaveText(nextName);
  await expect(parcels.first()).toContainText('Próxima a sair');
  await expect(parcels.first()).toHaveCSS('background-color', 'rgb(29, 36, 48)');

  await remove.click();
  await remove.click();
  const empty = queue.getByText('Nenhuma encomenda aguarda na fila.');
  await expect(empty).toBeVisible();
  await expect(empty).toHaveCSS('grid-column', '1 / -1');
  await expect(remove).toBeDisabled();
}
