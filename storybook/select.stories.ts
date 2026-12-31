import { SelectExample } from './components/select';
import type { Meta, StoryObj } from '@storybook/angular-vite';
const meta: Meta<SelectExample> = {
  title: 'Controles/Seletor',
  component: SelectExample,
  args: {
    options: [
      { value: 'canalizacoes', label: 'Canalizações Astrais' },
      { value: 'sanaka', label: 'Sanaka Bruna' },
    ],
    label: 'Categoria',
    emptyLabel: 'Todas as categorias',
    disabled: false,
    value: '',
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Seletor de opções usado em Posts, Jogo e Padaria. O campo aplica `sanaka-select` e o painel usa `panelClass="sanaka-select-panel"`. Associe o rótulo com `aria-labelledby` e mantenha `disableOptionCentering`. A tela fornece as opções e decide o que acontece ao selecionar.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<SelectExample>;

export const Default: Story = {
  name: 'Padrão',
};

export const Selected: Story = {
  name: 'Com seleção',
  args: { value: 'canalizacoes' },
};

export const Open: Story = {
  name: 'Painel aberto',
  args: { initiallyOpen: true },
};

export const Disabled: Story = {
  name: 'Desabilitado',
  args: { disabled: true },
};
