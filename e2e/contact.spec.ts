import { expectReady } from './support/assertions';
import { expect, test } from './support/site';
import type { Page } from '@playwright/test';

for (const language of [
  {
    locale: 'pt-BR',
    nameLabel: 'Nome',
    nameErrorText: 'Informe o seu nome.',
    messageLabel: 'Mensagem',
    emailErrorText: 'Informe um e-mail válido.',
  },
  {
    locale: 'en',
    nameLabel: 'Name',
    nameErrorText: 'Enter your name.',
    messageLabel: 'Message',
    emailErrorText: 'Enter a valid email address.',
  },
]) {
  test(`keeps contact fields in place while showing validation errors (${language.locale})`, async ({
    page,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
    await page.goto('/contato');
    await expectReady(page);
    if (language.locale === 'en')
      await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', language.locale);
    const name = page.locator('input[formcontrolname="name"]');
    const email = page.locator('input[formcontrolname="email"]');
    const nameError = page.locator('#contact-name-error');
    const emailError = page.locator('#contact-email-error');
    const message = page.getByRole('textbox', { name: language.messageLabel, exact: true });
    const messageError = page.locator('#contact-message-error');
    const fieldGeometry = () =>
      page
        .locator(
          '.contact-message :is(input:not([tabindex="-1"]), textarea, button[type="submit"])',
        )
        .evaluateAll((fields) => {
          const boxes = fields.map((field) => field.getBoundingClientRect());
          return boxes.map(({ top, width, height }) => ({
            top: top - boxes[0].top,
            width,
            height,
          }));
        });
    const initial = await fieldGeometry();

    await name.focus();
    await name.fill('   ');
    await page.keyboard.press('Tab');
    await expect(nameError).toBeVisible();
    await expect(emailError).toBeHidden();
    expect(await fieldGeometry()).toEqual(initial);
    await expect(email).toBeFocused();
    await expect(email).toHaveCSS('outline-width', '2px');
    await expect(email).toHaveCSS('outline-offset', '-2px');
    await expect(name).toHaveAccessibleName(language.nameLabel);
    await expect(name).toHaveAccessibleDescription(language.nameErrorText);

    await name.fill('Reader');
    await page.keyboard.press('Tab');
    await email.fill('reader@localhost');
    await page.keyboard.press('Tab');
    await expect(emailError).toBeVisible();
    await expect(email).toHaveAccessibleDescription(language.emailErrorText);
    await expect(nameError).toBeHidden();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(name).toBeFocused();
    await expect(name).toHaveCSS('outline-color', 'rgb(237, 201, 120)');
    expect(await fieldGeometry()).toEqual(initial);

    await message.focus();
    await page.keyboard.press('Tab');
    await expect(messageError).toBeVisible();
    expect(await fieldGeometry()).toEqual(initial);
    const [nameBox, emailBox, subjectBox, messageBox] = initial;
    expect(emailBox.top).toBeGreaterThan(nameBox.height);
    expect([emailBox.width, subjectBox.width, messageBox.width]).toEqual(
      Array(3).fill(nameBox.width),
    );
  });
}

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
    await expect(page.locator('.contact-message__status .sanaka-feedback--success')).toHaveCSS(
      'font-size',
      '14.4px',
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
