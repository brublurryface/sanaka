import type { Meta, StoryObj } from '@storybook/angular-vite';
import { EntregasLab } from '../src/app/pages/matrix/studies/entregas/entregas-lab';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-entregas',
  title: 'Matrix/Páginas completas/Entregas',
  component: EntregasLab,
} satisfies Meta<EntregasLab>;

export const Default: StoryObj<EntregasLab> = { name: 'Fila e próxima encomenda' };
