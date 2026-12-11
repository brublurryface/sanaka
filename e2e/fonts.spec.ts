import { expect, test } from './support/site';

test('loads the original typefaces from the site with external requests blocked', async ({
  page,
}) => {
  await page.goto('/');

  const fontSets = await page.evaluate(async () => {
    const samples = [
      ['500 1rem "Cormorant Garamond"', 'São Saṃvit'],
      ['400 1rem Inter', 'São Saṃvit'],
      ['400 1rem Roboto', 'São Saṃvit'],
      ['400 1rem "Material Icons"', 'close'],
    ];

    return Promise.all(
      samples.map(async ([descriptor, sample]) => {
        const faces = await document.fonts.load(descriptor, sample);
        return faces.length > 0 && faces.every((face) => face.status === 'loaded');
      }),
    );
  });

  expect(fontSets).toEqual([true, true, true, true]);
});
