import { expect, test } from '@playwright/test';

test('keeps the label, field and help in place in every validation example', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  );
  const preview = '/iframe.html?viewMode=story&id=controles-campo-de-formulario';
  const description = 'Usado para confirmar a assinatura.';
  const label = page.locator('.sanaka-editorial-label');
  const field = page.getByRole('textbox', { name: 'E-mail', exact: true });
  const error = page.locator('#catalog-email-error');
  const helper = page.locator('#catalog-email-description');
  const positions = () =>
    Promise.all([label.boundingBox(), field.boundingBox(), helper.boundingBox()]);

  await page.goto(`${preview}--default`);
  await expect(field).toBeVisible();
  await expect(error).toBeHidden();
  const defaultPositions = await positions();

  await page.goto(`${preview}--invalid`);
  await expect(error).toBeVisible();
  await expect.poll(positions).toEqual(defaultPositions);
  await expect(field).toHaveAccessibleDescription(`Informe um e-mail válido. ${description}`);

  await page.goto(`${preview}--long-error`);
  await expect(error).toBeVisible();
  await expect.poll(positions).toEqual(defaultPositions);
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
  await page.goto(`${preview}--default`);
  await expect(field).toHaveAccessibleDescription(description);
  await expect(error).toBeHidden();
  await expect.poll(positions).toEqual(defaultPositions);

  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS('outline-offset', '-2px');
});
