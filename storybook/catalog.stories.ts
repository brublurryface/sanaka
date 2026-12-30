import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MatrixCatalog } from '../src/app/pages/matrix/catalog/matrix-catalog';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-catalogo',
  title: 'Matrix/Páginas completas/Catálogo',
  component: MatrixCatalog,
} satisfies Meta<MatrixCatalog>;

export const Default: StoryObj<MatrixCatalog> = { name: 'Estudos disponíveis e planejados' };
