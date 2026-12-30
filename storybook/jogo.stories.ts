import type { Meta, StoryObj } from '@storybook/angular-vite';
import { JogoLab } from '../src/app/pages/matrix/studies/jogo/jogo-lab';
import { matrixPage } from './matrix-page';

export default {
  ...matrixPage,
  id: 'matrix-jogo',
  title: 'Matrix/Páginas completas/Jogo',
  component: JogoLab,
} satisfies Meta<JogoLab>;

export const Default: StoryObj<JogoLab> = { name: 'Gestos e resultado da rodada' };
