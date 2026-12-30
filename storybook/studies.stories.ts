import type { Meta, StoryObj } from '@storybook/angular-vite';
import { ObolosLab } from '../src/app/pages/matrix/studies/obolos/obolos-lab';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-estudos',
  title: 'Matrix/Páginas completas/Óbolos',
  component: ObolosLab,
} satisfies Meta<ObolosLab>;

export const Default: StoryObj<ObolosLab> = { name: 'Índice, seleção e histórico' };
