import { expect, test } from '@playwright/test';

const longError = 'Informe um e-mail válido, com no máximo 254 caracteres.';
const description = 'Usado para confirmar a assinatura.';

test('keeps the label, field and help in place in every validation example', async ({ page }) => {
  const preview = '/iframe.html?viewMode=story&id=controles-campo-de-formulario';
  const label = page.locator('.sanaka-editorial-label');
  const field = page.getByRole('textbox', { name: 'E-mail', exact: true });
  const error = page.locator('.sanaka-form-field__error');
  const helper = page.getByText(description, { exact: true });
  const positions = () =>
    Promise.all([label.boundingBox(), field.boundingBox(), helper.boundingBox()]);

  await page.goto(`${preview}--default`);
  await expect(field).toBeVisible();
  await expect(error).toBeHidden();
  await page.evaluate(() => document.fonts.ready);
  const defaultPositions = await positions();
  // Compara o mesmo recorte no mesmo navegador. O erro deve alterar só a área de aviso.
  const capture = () => field.screenshot({ animations: 'disabled', scale: 'css' });
  const original = await capture();

  await page.goto(`${preview}--invalid`);
  await expect(error).toBeVisible();
  await expect.poll(positions).toEqual(defaultPositions);
  expect((await capture()).equals(original), 'A validação alterou a imagem do campo').toBe(true);
  await expect(field).toHaveAccessibleDescription(`Informe um e-mail válido. ${description}`);

  await page.goto(`${preview}--long-error`);
  await expect(error).toBeVisible();
  await expect.poll(positions).toEqual(defaultPositions);
  expect((await capture()).equals(original), 'A validação alterou a imagem do campo').toBe(true);
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(`${longError} ${description}`);
  expect(
    await error.evaluate(
      (element) =>
        element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
    ),
  ).toBeGreaterThan(1);
  await page.goto(`${preview}--default`);
  await expect(field).toHaveAccessibleDescription(description);
  await expect(error).toBeHidden();
  await expect.poll(positions).toEqual(defaultPositions);
  expect((await capture()).equals(original), 'A validação alterou a imagem do campo').toBe(true);

  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-offset', '-2px');
});

test('keeps separate label and description associations for examples rendered together', async ({
  page,
}) => {
  await page.goto('/?path=/docs/controles-campo-de-formulario--docs');
  const preview = page.frameLocator('#storybook-preview-iframe');
  const namedFields = preview.getByRole('textbox', { name: 'E-mail', exact: true });

  await expect(preview.getByText(longError, { exact: true })).toBeVisible();
  const examples = await namedFields.count();
  expect(examples).toBeGreaterThanOrEqual(3);
  await expect(preview.locator('input[type=email]')).toHaveCount(examples);
  await expect(namedFields.first()).toHaveAccessibleDescription(description);
  await expect(namedFields.last()).toHaveAccessibleDescription(`${longError} ${description}`);
});
