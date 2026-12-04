import { expectReady } from './support/assertions';
import { expect, test } from './support/site';
import type { Page } from '@playwright/test';

test('keeps the contact fields aligned while showing one validation error', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
  await page.goto('/contato');
  await expectReady(page);
  const name = page.locator('input[formcontrolname="name"]');
  const email = page.locator('input[formcontrolname="email"]');
  const nameError = page.locator('#contact-name-error');
  const emailError = page.locator('#contact-email-error');
  const fieldGeometry = () =>
    page.locator('.contact-message__row input').evaluateAll((fields) => {
      const [first, second] = fields.map((field) => field.getBoundingClientRect());
      return {
        heights: [first.height, second.height],
        topDifference: Math.abs(first.top - second.top),
      };
    });
  const initial = await fieldGeometry();

  await name.focus();
  await page.keyboard.press('Tab');
  await expect(nameError).toBeVisible();
  await expect(emailError).toHaveCount(0);
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS('outline-width', '2px');
  await expect(email).toHaveCSS('outline-offset', '-2px');
  const withNameError = await fieldGeometry();
  expect(withNameError.heights).toEqual(initial.heights);
  if (!isMobile) expect(withNameError.topDifference).toBeLessThan(1);

  await name.fill('Reader');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(emailError).toBeVisible();
  await expect(nameError).toHaveCount(0);
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(name).toBeFocused();
  await expect(name).toHaveCSS('outline-color', 'rgb(237, 201, 120)');
  const withEmailError = await fieldGeometry();
  expect(withEmailError.heights).toEqual(initial.heights);
  if (!isMobile) expect(withEmailError.topDifference).toBeLessThan(1);
});

async function fillContact(page: Page) {
  await page.goto('/contato');
  await expectReady(page);
  await page.getByLabel('Nome', { exact: true }).fill('Reader');
  await page.getByLabel('E-mail', { exact: true }).fill('reader@example.test');
  await page.getByLabel('Mensagem', { exact: true }).fill('A synthetic contact message.');
}

// Page-scoped mocks take precedence over the context's no-write guard.
// These POSTs are fulfilled here and never reach Express, SMTP or an external service.
test('blocks duplicate contact submissions and resets only after confirmation', async ({
  page,
  baseURL,
}) => {
  let requests = 0;
  let release!: () => void;
  const response = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(new URL('/api/contact', baseURL).href, async (route) => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toMatchObject({
      email: 'reader@example.test',
      message: 'A synthetic contact message.',
    });
    requests++;
    await response;
    await route.fulfill({ json: { delivered: true } });
  });
  try {
    await fillContact(page);
    await page.getByRole('button', { name: 'Enviar mensagem' }).click();
    await expect.poll(() => requests).toBe(1);
    await expect(page.getByRole('button', { name: 'Enviando' })).toBeDisabled();
    await page.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit());
    expect(requests).toBe(1);
    release();
    await expect(page.locator('.contact-message__status')).toContainText(
      'Sua mensagem foi enviada.',
    );
    await expect(page.getByLabel('Nome', { exact: true })).toBeEmpty();
    await expect(page.getByLabel('Mensagem', { exact: true })).toBeEmpty();
    expect(requests).toBe(1);
  } finally {
    release();
  }
});

test('retains an unconfirmed message and translates feedback without another POST', async ({
  page,
  baseURL,
}) => {
  let requests = 0;
  await page.route(new URL('/api/contact', baseURL).href, async (route) => {
    expect(route.request().method()).toBe('POST');
    requests++;
    await route.fulfill({ status: 504, json: { delivered: false, reason: 'unconfirmed' } });
  });
  await fillContact(page);
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.locator('.contact-message__status')).toContainText(
    'Sua mensagem pode ter sido enviada.',
  );
  await expect(page.getByLabel('Mensagem', { exact: true })).toHaveValue(
    'A synthetic contact message.',
  );
  await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('.contact-message__status')).toContainText(
    'Your message may have been sent.',
  );
  expect(requests).toBe(1);
});

test('preserves rate-limit feedback without retrying a contact automatically', async ({
  page,
  baseURL,
}) => {
  let requests = 0;
  await page.route(new URL('/api/contact', baseURL).href, async (route) => {
    expect(route.request().method()).toBe('POST');
    requests++;
    await route.fulfill({
      status: 429,
      headers: { 'Retry-After': '900' },
      json: { delivered: false },
    });
  });
  await fillContact(page);
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.locator('.contact-message__status')).toContainText(
    'Muitas mensagens chegaram em pouco tempo.',
  );
  await expect(page.getByLabel('Mensagem', { exact: true })).toHaveValue(
    'A synthetic contact message.',
  );
  await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
  expect(requests).toBe(1);
});

test('preserves a message after a malformed delivery receipt', async ({ page, baseURL }) => {
  let submits = 0;
  await page.route(new URL('/api/contact', baseURL).href, async (route) => {
    submits++;
    await route.fulfill({ json: { delivered: 'false' } });
  });
  await fillContact(page);
  await page.getByRole('button', { name: 'Enviar mensagem' }).click();
  await expect(page.locator('.contact-message__status')).toContainText(
    'Sua mensagem pode ter sido enviada.',
  );
  await expect(page.getByLabel('Mensagem', { exact: true })).toHaveValue(
    'A synthetic contact message.',
  );
  expect(submits).toBe(1);
});
