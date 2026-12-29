import { checkGameRound, checkBakeryOrder } from '../testing/matrix-interactions';
import { expectReady } from './support/assertions';
import { test } from './support/site';

test('selects both game moves with the shared dropdown and preserves the invalid scenario', async ({
  page,
}) => {
  await page.goto('/matrix/jogo');
  await expectReady(page);

  await checkGameRound(page);
});

test('selects the bakery product and disables it while the order awaits a response', async ({
  page,
}) => {
  await page.goto('/matrix/padaria');
  await expectReady(page);
  await checkBakeryOrder(page);
});
