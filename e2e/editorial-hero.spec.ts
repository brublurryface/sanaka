import { expectEditorialCopy, expectEditorialIntro } from './support/editorial-intro';
import { expectReady } from './support/assertions';
import { expect, test } from './support/site';

const exhibits = new Map([
  ['/matrix/components', 'component-exhibit'],
  ['/matrix/rest-api', 'rest-exhibit'],
]);

for (const path of [
  '/posts',
  '/sobre',
  '/contato',
  '/sanaka-loka',
  '/matrix',
  ...exhibits.keys(),
  '/matrix/jogo',
  '/matrix/obolos',
  '/matrix/padaria',
  '/matrix/entregas',
]) {
  test('renders the labelled editorial hero on ' + path, async ({ page }) => {
    await page.goto(path);
    await expectReady(page);
    const hero = page.locator('.sanaka-atmosphere-hero--cinematic');
    const title = hero.getByRole('heading', { level: 1 });
    await expect(title).toBeVisible();
    await expect(title).toHaveAttribute('id', /.+/);
    await expect(hero).toHaveAttribute('aria-labelledby', await title.evaluate((el) => el.id));
    const image = hero.locator('img.sanaka-atmosphere-hero__image');
    await expect(image).toHaveAttribute('alt', /\S/);
    await expect(image).toHaveAttribute('fetchpriority', 'high');
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect
      .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    await expect(hero.locator('.sanaka-atmosphere-hero__veil')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expectEditorialCopy(hero);
    if (path === '/sobre' || path === '/sanaka-loka') await expectEditorialIntro(hero);
    const fragment = exhibits.get(path);
    if (fragment) {
      await expect(hero.getByRole('link').first()).toHaveAttribute('href', '/matrix');
      const action = hero.getByRole('link').last();
      await expect(action).toHaveAttribute('href', path + '#' + fragment);
      await action.press('Enter');
      await expect(page.locator('#' + fragment)).toBeInViewport();
    }
  });
}
