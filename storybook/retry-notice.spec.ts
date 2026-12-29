import { expect, test } from '@playwright/test';

import { expectRetryFocus, expectRetryNotice } from '../testing/retry-appearance';

for (const example of [
  {
    story: 'default',
    alignment: 'start',
    message: 'Não foi possível carregar as publicações.',
    action: 'Tentar novamente',
  },
  {
    story: 'centered',
    alignment: 'center',
    message: 'A órbita dos livros se desfez por um instante.',
    action: 'Tentar reunir os volumes',
  },
] as const) {
  test(`keeps the shared style and emits one retry per key in the ${example.story} notice`, async ({
    page,
  }) => {
    await page.goto('/iframe.html?viewMode=story&id=avisos-retentativa--' + example.story);
    const notice = page.getByRole('alert');
    await expect(notice).toContainText(example.message);
    await expectRetryNotice(notice, example.alignment);
    const button = notice.getByRole('button', { name: example.action });
    const attempts = page.getByRole('status');
    await expect(attempts).toHaveCSS('font-size', '14.4px');
    await expect(attempts).toHaveText('Tentativas solicitadas: 0');
    await page.keyboard.press('Tab');
    await expectRetryFocus(button);
    await page.keyboard.press('Enter');
    await expect(attempts).toHaveText('Tentativas solicitadas: 1');
    await page.keyboard.press('Space');
    await expect(attempts).toHaveText('Tentativas solicitadas: 2');
  });
}
