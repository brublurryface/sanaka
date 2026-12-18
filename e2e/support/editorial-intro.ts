import { expect, type Locator } from '@playwright/test';

export async function expectArtworkShadow(copy: Locator) {
  await expect(copy).not.toHaveCSS('text-shadow', 'none');
  const shadow = await copy.evaluate((el) => getComputedStyle(el).textShadow);
  expect(shadow.match(/rgba?\(/g)).toHaveLength(4);
  const overrides = await copy.evaluate(
    (root, expected) =>
      Array.from(root.querySelectorAll('*'))
        .filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
          ),
        )
        .filter((el) => getComputedStyle(el).textShadow !== expected)
        .map((el) => el.textContent?.trim()),
    shadow,
  );
  expect(overrides, 'All words over artwork must inherit the editorial shadow').toEqual([]);
}

export async function expectEditorialCopy(hero: Locator) {
  const shell = hero.locator('.sanaka-atmosphere-shell');
  await expectArtworkShadow(shell);
  const label = shell.locator('.sanaka-editorial-label');
  const lineHeight = await label.evaluate((el) => {
    const style = getComputedStyle(el);
    return Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize);
  });
  expect(lineHeight).toBeCloseTo(1.5, 5);
}

export async function expectEditorialIntro(hero: Locator) {
  const copy = hero.locator('p, h1 span');
  await expect(copy).toHaveCount(4);
  const gold = 'rgb(237, 201, 120)';
  const ivory = 'rgb(245, 236, 221)';
  for (const [index, color] of [gold, ivory, gold, ivory].entries()) {
    await expect(copy.nth(index)).toHaveCSS('color', color);
  }
  await expect.poll(() => hero.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
}
