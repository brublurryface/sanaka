import { TileGridExample } from './components/tile-grid';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'dados-grade',
  title: 'Exibição de dados/Grade selecionável',
  component: TileGridExample,

  args: { items: ['Ametista', 'Quartzo', 'Jade', 'Ônix'], disabled: false },
} satisfies Meta<TileGridExample>;
export const Default: StoryObj<TileGridExample> = { name: 'Demonstração' };
