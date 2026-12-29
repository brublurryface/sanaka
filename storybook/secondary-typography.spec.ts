import { expect, test } from '@playwright/test';

test('compares public text roles without clipping long copy', async ({ page }) => {
  await page.goto(
    '/iframe.html?viewMode=story&id=tipografia-e-estados-textos-secundarios--comparison',
  );
  const examples = page.locator('#storybook-root dd');
  await expect(examples).toHaveCount(8);
  for (const [role, size] of [
    ['description', '16px'],
    ['supporting-text', '16px'],
    ['empty-state', '16px'],
    ['counter', '14.4px'],
    ['metadata--compact', '12.8px'],
    ['feedback--success', '14.4px'],
    ['feedback--error', '14.4px'],
  ]) {
    await expect(page.locator('#storybook-root .sanaka-' + role)).toHaveCSS('font-size', size);
  }
  await expect(page.locator('#storybook-root .sanaka-feedback--error')).toHaveCSS(
    'color',
    'rgb(241, 164, 140)',
  );
  expect(
    await examples.evaluateAll((nodes) =>
      nodes.every((node) => node.scrollWidth <= node.clientWidth),
    ),
  ).toBe(true);
});
