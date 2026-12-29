import { expect, type Locator } from '@playwright/test';

/** A mesma verificação é executada no catálogo e em cada página publicada. */
export async function expectSearchAppearance(input: Locator, clear: Locator) {
  await expect(input).toBeVisible();
  await expect(clear).toBeVisible();
  await expect(clear).toHaveAttribute('type', 'button');
  await expect(clear).toHaveAttribute(
    'aria-controls',
    await input.evaluate((element) => element.id),
  );
  await expect(input).toHaveCSS('font-family', /^Inter,/);
  await expect(input).toHaveCSS('border-top-width', '1px');
  await expect(clear).toHaveCSS('width', '48px');
  const aligned = await input.evaluate((element) => {
    const field = element.getBoundingClientRect();
    const action = element.parentElement?.querySelector('button')?.getBoundingClientRect();
    return (
      action &&
      Math.abs(field.right - action.right) < 1 &&
      Math.abs(field.height - action.height) < 1
    );
  });
  expect(aligned).toBe(true);
}
