import english from '../public/i18n/en.json';
import portuguese from '../public/i18n/pt-BR.json';
import { expect, test } from './support/site';

for (const { locale, newsletter } of [
  { locale: 'pt-BR', newsletter: portuguese.newsletter },
  { locale: 'en', newsletter: english.newsletter },
]) {
  test(`keeps newsletter controls in place during validation (${locale})`, async ({
    page,
    site,
    isMobile,
  }) => {
    if (isMobile) await page.setViewportSize({ width: 320, height: 660 });
    const availability = site.holdNext('newsletter');
    await page.goto('/posts#newsletter');
    await availability.requested;
    await availability.release({ json: { available: true } });

    if (locale === 'en') await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', locale);

    const form = page.locator('app-newsletter-signup form');
    const email = form.getByRole('textbox', { name: newsletter.email, exact: true });
    const consent = form.getByRole('checkbox', { name: newsletter.consent, exact: true });
    const submit = form.getByRole('button', { name: newsletter.submit });
    const emailError = form.locator('#newsletter-email-error');
    const consentError = form.locator('#newsletter-consent-error');
    const geometry = () =>
      form
        .locator(
          'label:has(input[type=email]), label:has(input[type=email]) span, input[type=email], #newsletter-email-error, button[type=submit], input[type=checkbox], #newsletter-privacy',
        )
        .evaluateAll((elements) => {
          const boxes = elements.map((element) => element.getBoundingClientRect());
          return boxes.map(({ top, left, width, height }) => ({
            top: top - boxes[0].top,
            left: left - boxes[0].left,
            width,
            height,
          }));
        });
    await expect(form.locator('#newsletter-privacy')).toHaveCSS('font-size', '14.4px');
    await expect(email).toHaveAccessibleDescription(newsletter.privacy);
    const before = await geometry();

    await email.focus();
    await page.keyboard.press('Tab');
    await expect(submit).toBeFocused();
    await expect(emailError).toBeVisible();
    await expect(consentError).toBeHidden();
    await expect.poll(geometry).toEqual(before);
    await page.keyboard.press('Shift+Tab');
    await expect(email).toBeFocused();
    await expect(email).toHaveCSS('outline-offset', '-2px');

    await submit.click();
    await expect(emailError).toBeVisible();
    await expect(consentError).toBeVisible();
    await expect.poll(geometry).toEqual(before);
    await expect(email).toHaveAccessibleName(newsletter.email);
    await expect(email).toHaveAccessibleDescription(
      `${newsletter.errors.email.replace('{{limit}}', '254')} ${newsletter.privacy}`,
    );
    await expect(consent).toHaveAccessibleDescription(newsletter.errors.consent);
    const [labelBox, labelText, emailBox, errorBox, submitBox] = await geometry();
    expect(emailBox.top).toBeGreaterThan(labelText.top + labelText.height);
    expect(emailBox.left).toEqual(labelBox.left);
    expect(emailBox.width).toEqual(labelBox.width);
    expect(errorBox.top).toBeGreaterThan(emailBox.top + emailBox.height);
    if (isMobile) {
      expect(submitBox.top).toBeGreaterThan(errorBox.top + errorBox.height);
      expect(
        await emailError.evaluate(
          (error) =>
            error.getBoundingClientRect().height / parseFloat(getComputedStyle(error).lineHeight),
        ),
      ).toBeGreaterThan(1);
    } else {
      expect(submitBox.top + submitBox.height).toBeCloseTo(emailBox.top + emailBox.height, 0);
    }

    await email.fill('reader@localhost');
    await expect(emailError).toBeVisible();
    await expect.poll(geometry).toEqual(before);
    await email.fill('reader@example.test');
    await consent.check();
    await expect(emailError).toBeHidden();
    await expect(consentError).toBeHidden();
    await expect(form.locator('#newsletter-privacy')).toHaveCSS('font-size', '14.4px');
    await expect(email).toHaveAccessibleDescription(newsletter.privacy);
    await expect(consent).toHaveAccessibleDescription('');
    await expect.poll(geometry).toEqual(before);
  });
}
