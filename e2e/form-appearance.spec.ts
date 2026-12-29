import { expectReady } from './support/assertions';
import { expect, test } from './support/site';
import type { Locator } from '@playwright/test';

function appearance(control: Locator) {
  return control.evaluate((element) => {
    const css = getComputedStyle(element);
    return {
      minHeight: css.minHeight,
      padding: css.padding,
      border: css.border,
      background: css.backgroundColor,
      color: css.color,
      font: css.font,
      fontWeight: css.fontWeight,
      letterSpacing: css.letterSpacing,
      outline: css.outline,
      offset: css.outlineOffset,
    };
  });
}

test('shares field and submit styles across contact and newsletter', async ({ page, site }) => {
  const snapshot = async (form: Locator) => {
    const email = form.locator('input[type=email]');
    const submit = form.locator('button[type=submit]');
    await expect(email).toBeVisible();
    const honeypot = form.locator('div[aria-hidden=true] label input[name=website]');
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
    await expect(honeypot).toHaveAttribute('autocomplete', 'off');
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const field = await appearance(email);
    const button = await appearance(submit);
    await submit.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');

    await expect(submit).toBeFocused();
    const focus = await appearance(submit);
    await submit.hover();
    const hover = await appearance(submit);
    return { field, button, focus, hover };
  };
  await page.goto('/contato');
  await expectReady(page);
  const contact = await snapshot(page.locator('.contact-message form'));
  expect(contact.field.minHeight).toBe('52px');
  expect(contact.button.fontWeight).toBe('700');
  expect(contact.focus.offset).toBe('4px');
  const availability = site.holdNext('newsletter');
  await page.goto('/posts#newsletter');
  await availability.requested;
  await availability.release({ json: { available: true } });
  const newsletter = await snapshot(page.locator('app-newsletter-signup form'));
  expect(newsletter).toEqual(contact);
});
