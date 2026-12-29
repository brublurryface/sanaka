import { expect, test } from '@playwright/test';

test('presents a native submit button with keyboard focus and a pending state', async ({
  page,
}) => {
  const preview = '/iframe.html?viewMode=story&id=controles-envio';
  await page.goto(`${preview}--default`);
  const button = page.getByRole('button', { name: 'Enviar mensagem', exact: true });
  await expect(button).toHaveAttribute('type', 'submit');
  await expect(button).toBeEnabled();
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-width', '1px');
  await expect(button).toHaveCSS('outline-offset', '4px');
  await page.goto(`${preview}--sending`);
  const pending = page.getByRole('button', { name: 'Enviando', exact: true });
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveCSS('opacity', '0.58');
});
