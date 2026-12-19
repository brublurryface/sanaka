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

// O WebKit arredonda margens e preenchimentos para frações de 1/64 px.
export async function expectEditorialSpacing(element: Locator, property: string, pixels: number) {
  const value = await element.evaluate(
    (el, name) => Number.parseFloat(getComputedStyle(el).getPropertyValue(name)),
    property,
  );
  expect(Math.abs(value - pixels), property).toBeLessThanOrEqual(1 / 64);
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
  await expect(label).toHaveCSS('margin-bottom', '0px');
  await expectEditorialSpacing(shell.locator('h1'), 'margin-top', 17.6);
  const intro = shell.locator('h1 + p');
  const wide = await hero.evaluate(() => matchMedia('(min-width: 1100px)').matches);
  await expect(intro).toHaveCSS('max-width', wide ? '768px' : '672px');
  await expect(intro).toHaveCSS('margin-top', '20px');
  await expect(intro).toHaveCSS('margin-bottom', '0px');
  await expect(intro).toHaveCSS('white-space', 'pre-line');
  await expect.poll(() => shell.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
}

export async function expectEditorialIntro(hero: Locator) {
  await expect.poll(() => hero.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const copy = hero.locator('p, h1 span');
  await expect(copy).toHaveCount(4);
  const gold = 'rgb(237, 201, 120)';
  const ivory = 'rgb(245, 236, 221)';
  for (const [index, color] of [gold, ivory, gold, ivory].entries()) {
    await expect(copy.nth(index)).toHaveCSS('color', color);
  }
}
