import type { Meta, StoryObj } from '@storybook/angular-vite';
import { PadariaLab } from '../src/app/pages/matrix/studies/padaria/padaria-lab';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-padaria',
  title: 'Matrix/Páginas completas/Padaria',
  component: PadariaLab,
} satisfies Meta<PadariaLab>;

export const Default: StoryObj<PadariaLab> = { name: 'Cardápio, pedido e pagamento' };
