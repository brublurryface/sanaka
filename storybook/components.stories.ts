import type { Meta, StoryObj } from '@storybook/angular-vite';
import { Matrix } from '../src/app/pages/matrix/matrix';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-components',
  title: 'Matrix/Componentes',
  component: Matrix,
} satisfies Meta<Matrix>;

export const Default: StoryObj<Matrix> = { name: 'Mensagem e resposta' };
