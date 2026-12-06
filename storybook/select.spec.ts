import { expect, test } from '@playwright/test';

const storyUrl = (state: string) => `/iframe.html?id=controles-seletor--${state}&viewMode=story`;

test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  );
});

test('renders the shared field and panel and restores focus after keyboard selection', async ({
  page,
}) => {
  await page.goto(storyUrl('default'));
  const field = page.getByRole('combobox', { name: 'Categoria' });
  await expect(field).toHaveText('Todas as categorias');
  await field.focus();
  await field.press('Enter');

  const panel = page.getByRole('listbox');
  await expect(panel).toBeVisible();
  await expect(field).toHaveCSS('outline-width', '2px');
  await expect(panel).toHaveCSS('background-color', 'rgb(13, 17, 23)');
  await expect(panel).toHaveCSS('border-inline-start', '2px solid rgb(237, 201, 120)');
  await expect(panel).toHaveCSS('border-block-start-width', '0px');
  await expect
    .poll(async () => {
      const control = await field.boundingBox();
      const dropdown = await panel.boundingBox();
      if (!control || !dropdown) return Infinity;
      return Math.max(Math.abs(control.x - dropdown.x), Math.abs(control.width - dropdown.width));
    })
    .toBeLessThan(1);

  await page.keyboard.press('End');
  const option = panel.getByRole('option', { name: 'Sanaka Bruna' });
  await expect(option).toHaveCSS('background-color', 'rgb(237, 201, 120)');
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(field).toBeFocused();
  await expect(field).toHaveText('Sanaka Bruna');
});

test('documents the shared classes and presents the selected, open and disabled states', async ({
  page,
}) => {
  const field = page.getByRole('combobox', { name: 'Categoria' });

  await page.goto(storyUrl('selected'));
  await expect(field).toHaveText('Canalizações Astrais');

  await page.goto(storyUrl('disabled'));
  await expect(field).toBeDisabled();
  await expect(field).toHaveAttribute('tabindex', '-1');

  await page.goto('/?path=/docs/controles-seletor--docs');
  const preview = page.frameLocator('#storybook-preview-iframe');
  await expect(preview.getByRole('heading', { name: 'Seletor', exact: true })).toBeVisible();
  await expect(preview.getByText('sanaka-select', { exact: true }).first()).toBeVisible();
  await expect(
    preview.getByText('panelClass="sanaka-select-panel"', { exact: true }),
  ).toBeVisible();

  await page.goto('/?path=/story/controles-seletor--open');
  const openField = preview.getByRole('combobox', { name: 'Categoria' });
  await expect(openField).toHaveAttribute('aria-expanded', 'true');
  await expect(preview.getByRole('listbox')).toBeVisible();
});
