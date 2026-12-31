import { SearchExample } from './components/search';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'controles-busca',
  title: 'Controles/Busca',
  component: SearchExample,
  args: { joined: false },
  decorators: [translated],
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Digite para exibir a ação de limpeza. Ao limpar, o foco volta ao campo. A página decide quando consultar. Na variante com botão, pressione Enter para simular a consulta local.',
      },
    },
  },
} satisfies Meta<SearchExample>;
export const Default: StoryObj<SearchExample> = { name: 'Busca com limpeza' };
export const Joined: StoryObj<SearchExample> = {
  name: 'Com botão de consulta',
  args: { joined: true },
};
