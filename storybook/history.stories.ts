import { HistoryExample } from './components/history';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'dados-historico',
  title: 'Exibição de dados/Histórico',
  component: HistoryExample,
  decorators: [translated],
  args: { playback: true },
} satisfies Meta<HistoryExample>;
export const Default: StoryObj<HistoryExample> = { name: 'Demonstração' };
