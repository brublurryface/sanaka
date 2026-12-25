import { expect, type Locator } from '@playwright/test';

export async function expectRetryAppearance(message: Locator, button: Locator): Promise<void> {
  await expect(button).toBeVisible();
  await button.page().evaluate(() => document.fonts.ready.then(() => undefined));
  for (const element of [message, button]) {
    await expect(element).toHaveCSS('font-family', /^Inter,/);
    await expect(element).toHaveCSS('font-size', '16px');
    await expect(element).toHaveCSS('line-height', '24px');
  }
  await expect(button).toHaveAttribute('type', 'button');
  expect(
    Math.round(await button.evaluate((element) => element.getBoundingClientRect().height)),
  ).toBe(52);
  await expect(button).toHaveCSS('background-color', 'rgba(13, 17, 23, 0.78)');
  await expect(button).toHaveCSS('color', 'rgb(237, 201, 120)');
  await expect(button).toHaveCSS('margin-top', '32px');
  await expect(button).toHaveCSS('padding', '12.8px 16px');
  await expect(button).toHaveCSS('border-top', '1px solid rgb(237, 201, 120)');
  await expect(button).toHaveCSS('text-decoration-line', 'none');
}

export async function expectRetryNotice(notice: Locator, alignment: 'start' | 'center') {
  const message = notice.locator('p');
  const button = notice.getByRole('button');
  await expectRetryAppearance(message, button);
  await expect(message).toHaveCSS('text-align', alignment);
  await expect(notice).toHaveCSS('border-top-width', '0px');
  const positions = await notice.evaluate((host, centered) => {
    const box = host.getBoundingClientRect();
    return Array.from(host.children, (element) => {
      const rect = element.getBoundingClientRect();
      return rect.left - box.left - (centered ? (box.width - rect.width) / 2 : 0);
    });
  }, alignment === 'center');
  expect(positions).toHaveLength(2);
  for (const offset of positions) expect(Math.abs(offset)).toBeLessThan(1);
}

export async function expectRetryFocus(button: Locator): Promise<void> {
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-width', '1px');
  await expect(button).toHaveCSS('outline-style', 'solid');
  await expect(button).toHaveCSS('outline-color', 'rgb(245, 236, 221)');
  await expect(button).toHaveCSS('outline-offset', '5px');
}
