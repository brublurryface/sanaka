import { expect, type Locator } from '@playwright/test';

export async function expectEditorialIntro(hero: Locator) {
  const shell = hero.locator('.sanaka-atmosphere-shell');
  await expect(shell).not.toHaveCSS('text-shadow', 'none');
  const shadow = await shell.evaluate((el) => getComputedStyle(el).textShadow);
  const copy = shell.locator('p, h1 span');
  await expect(copy).toHaveCount(4);
  const gold = 'rgb(237, 201, 120)';
  const ivory = 'rgb(245, 236, 221)';
  for (const [index, color] of [gold, ivory, gold, ivory].entries()) {
    await expect(copy.nth(index)).toHaveCSS('color', color);
    await expect(copy.nth(index)).toHaveCSS('text-shadow', shadow);
  }
  await expect.poll(() => hero.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
}
