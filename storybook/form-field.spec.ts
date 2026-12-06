import { expect, test } from '@playwright/test';

test('keeps space for the translated error and exposes it only when invalid', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  );
  const preview = '/iframe.html?viewMode=story&id=controles-campo-de-formulario';
  const description = 'Use um endereço em que você possa receber mensagens.';
  const field = page.getByRole('textbox', { name: 'E-mail', exact: true });
  const error = page.locator('#catalog-email-error');
  const helper = page.locator('#catalog-email-description');

  await page.goto(`${preview}--default`);
  await expect(field).toHaveAccessibleDescription(description);
  await expect(error).toBeHidden();
  const defaultBox = await helper.boundingBox();

  await page.goto(`${preview}--long-error`);
  await expect(error).toBeVisible();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription(
    `Informe um e-mail válido, com no máximo 254 caracteres. ${description}`,
  );
  expect(
    await error.evaluate(
      (element) =>
        element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
    ),
  ).toBeGreaterThan(1);
  expect(await helper.boundingBox()).toEqual(defaultBox);

  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-offset', '-2px');
});
