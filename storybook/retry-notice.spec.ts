import { expect, test } from '@playwright/test';

test('requests one retry per keyboard activation', async ({ page }) => {
  await page.goto('/iframe.html?viewMode=story&id=avisos-retentativa--archive');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Não foi possível carregar as publicações.');
  const button = alert.getByRole('button', { name: 'Tentar novamente' });
  const attempts = page.getByRole('status');
  await expect(attempts).toHaveText('Tentativas solicitadas: 0');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(attempts).toHaveText('Tentativas solicitadas: 1');
  await page.keyboard.press('Space');
  await expect(attempts).toHaveText('Tentativas solicitadas: 2');
});
