import { expect, test } from '@playwright/test';

import { expectRetryFocus, expectRetryNotice } from '../testing/retry-appearance';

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

test('keeps the same typography and button geometry across retry examples', async ({ page }) => {
  const preview = '/iframe.html?viewMode=story&id=avisos-retentativa--';
  const widths = new Set<number>();
  for (const story of ['archive', 'categories', 'load-more', 'article', 'puzzle', 'books']) {
    await page.goto(preview + story);
    const notice = page.getByRole('alert');
    const button = notice.getByRole('button');
    await expectRetryNotice(notice, story === 'article' || story === 'books' ? 'center' : 'start');
    if (story !== 'books') {
      widths.add(await button.evaluate((element) => element.getBoundingClientRect().width));
    }
    await page.keyboard.press('Tab');
    await expectRetryFocus(button);
  }
  expect(widths.size).toBe(1);
});
