import { expectReady } from './support/assertions';
import { expect, test } from './support/site';

test('keeps every inventory tile stable when the pointer moves and the inspected index changes', async ({
  page,
  isMobile,
}) => {
  await page.goto('/matrix/obolos');
  await expectReady(page);

  const inventory = page.locator('.study-array');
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
});

test('keeps numeric stepping available by pointer and keyboard in both studies', async ({
  page,
}) => {
  const increase = page.getByRole('button', { name: 'Aumentar valor', exact: true });
  const decrease = page.getByRole('button', { name: 'Diminuir valor', exact: true });
  await page.goto('/matrix/obolos');
  await expectReady(page);
  const index = page.getByRole('spinbutton', { name: /Posição que você quer consultar/ });
  await expect(index).toHaveValue('0');
  await increase.click();
  await expect(index).toHaveValue('1');
  await expect(index).toBeFocused();
  await index.press('ArrowUp');
  await expect(index).toHaveValue('2');
  await decrease.click();
  await expect(index).toHaveValue('1');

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
