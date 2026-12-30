import { MATRIX_EXPERIMENTS } from '../src/app/pages/matrix/matrix-experiments';
// Óbolos e Portal REST mantêm os endereços originais do Storybook.
export const matrixStories = new Map(
  MATRIX_EXPERIMENTS.filter((item) => item.status === 'available').map((item) => {
    const slug = item.id === 'obolos' ? 'estudos' : item.id === 'rest-api' ? 'portal' : item.id;
    return ['matrix-' + slug + '--default', item] as const;
  }),
);
