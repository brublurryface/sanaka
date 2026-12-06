import { expectReady } from './support/assertions';
import { expect, test } from './support/site';

test('reveals and focuses the lookup result even when the index was already consulted', async ({
  page,
}) => {
  await page.goto('/matrix/obolos');
  await expectReady(page);
  const consult = page.getByRole('button', { name: 'Consultar posição', exact: true });
  const index = page.getByRole('spinbutton', { name: /Posição que você quer consultar/ });
  const result = page.locator('.study-step-viewer').getByRole('status');
  await consult.evaluate((button) => {
    window.scrollBy({
      top: button.getBoundingClientRect().bottom - window.innerHeight + 12,
      behavior: 'instant',
    });
  });
  await expect(consult).toBeInViewport({ ratio: 1 });
  await expect(result).not.toBeInViewport();
  await consult.focus();
  await consult.press('Enter');
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport({ ratio: 1 });
  await expect(result).toContainText('Na posição 0 está samvit.');

  await index.fill('1');
  await expect(index).toBeFocused();
  await expect(result).toContainText('Na posição 1 está mors.');
  await consult.click();
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport({ ratio: 1 });
});

test('keeps every inventory tile stable when the pointer moves and the inspected index changes', async ({
  page,
  isMobile,
}) => {
  await page.goto('/matrix/obolos');
  await expectReady(page);

  const inventory = page.locator('.matrix-study-tile-grid');
  const coins = inventory.getByRole('button');
  const first = coins.nth(0);
  const second = coins.nth(1);
  const boxes = () =>
    coins.evaluateAll((elements) => {
      const origin = elements[0].closest('ol')!.getBoundingClientRect();
      return elements.map((element) => {
        const { left, top, width, height } = element.getBoundingClientRect();
        return [left - origin.left, top - origin.top, width, height];
      });
    });
  await expect(coins).toHaveCount(6);
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(first).toHaveCSS('border-top-width', '1px');
  const initial = await boxes();
  expect(new Set(initial.map((box) => box.slice(2).join(','))).size).toBe(1);
  if (!isMobile) {
    await second.hover();
    await expect(second).toHaveCSS('border-top-width', '1px');
    expect(await boxes()).toEqual(initial);
  }
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await expect(second).toHaveAccessibleDescription('em inspeção');
  await expect(second).toHaveCSS('border-top-width', '1px');
  expect(await boxes()).toEqual(initial);
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  expect(await boxes()).toEqual(initial);

  await page.getByRole('button', { name: '2 Organizar a caixa', exact: true }).click();
  await page.getByLabel('Nome da moeda a adicionar').fill('identificador-comprido');
  await page.getByRole('button', { name: 'Adicionar ao final', exact: true }).click();
  await expect(coins).toHaveCount(7);
  expect(new Set((await boxes()).map((box) => box.slice(2).join(','))).size).toBe(1);
});

test('keeps numeric stepping available by pointer and keyboard in both studies', async ({
  page,
}) => {
  const increase = page.getByRole('button', { name: 'Aumentar valor', exact: true });
  const decrease = page.getByRole('button', { name: 'Diminuir valor', exact: true });
  await page.goto('/matrix/obolos');
  await expectReady(page);
  const index = page.getByRole('spinbutton', { name: /Posição que você quer consultar/ });
  const inventory = page.locator('.matrix-study-tile-grid');
  const coins = inventory.getByRole('button');
  const result = page.locator('.study-step-viewer').getByRole('status');
  await expect(index).toHaveValue('0');
  await coins.nth(0).click();
  await expect(result).toContainText('Na posição 0 está samvit.');
  await increase.click();
  await expect(index).toHaveValue('1');
  await expect(index).toBeFocused();
  await expect(result).toContainText('Na posição 1 está mors.');
  await expect(coins.nth(1)).toHaveCSS('background-color', 'rgb(29, 36, 48)');
  await expect(coins.nth(0)).toHaveCSS('background-color', 'rgb(22, 27, 34)');
  await index.press('ArrowUp');
  await expect(index).toHaveValue('2');
  await expect(result).toContainText('Na posição 2 está akasha.');
  await decrease.click();
  await expect(index).toHaveValue('1');
  await expect(result).toContainText('Na posição 1 está mors.');
  await index.fill('4');
  await expect(coins.nth(4)).toHaveAttribute('aria-pressed', 'true');
  await expect(coins.nth(4)).toHaveCSS('background-color', 'rgb(29, 36, 48)');
  await expect(result).toContainText('Na posição 4 está nandini.');
  await index.fill('99');
  await expect(inventory.locator('button[aria-pressed="true"]')).toHaveCount(0);
  await expect(result).toContainText('A posição 99 não existe');
  await index.fill('');
  await expect(result).toContainText('Digite um índice para consultar uma posição.');

  await page.goto('/matrix/padaria');
  await expectReady(page);
  await page.getByRole('button', { name: '2 Criar um pedido', exact: true }).click();
  const quantity = page.getByRole('spinbutton', { name: /Quantidade/ });
  await expect(quantity).toHaveValue('2');
  await decrease.click();
  await expect(quantity).toHaveValue('1');
  await quantity.press('ArrowUp');
  await expect(quantity).toHaveValue('2');
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(quantity).toBeDisabled();
  await expect(increase).toBeDisabled();
  await expect(decrease).toBeDisabled();
});

test('keeps delivery tiles uniform and highlights the next parcel as the queue advances', async ({
  page,
}) => {
  await page.goto('/matrix/entregas');
  await expectReady(page);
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
});
