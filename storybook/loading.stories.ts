import type { Meta, StoryObj } from '@storybook/angular-vite';
import { LoadingIndicator } from '../src/app/shared/loading-indicator/loading-indicator';
import { LOADING_ARTWORK } from '../src/app/shared/loading-indicator/loading-artwork';

const meta: Meta<LoadingIndicator> = {
  id: 'avisos-carregamento',
  title: 'Avisos/Carregamento',
  component: LoadingIndicator,
  args: { variant: 'vasuki', label: 'Carregando publicações', compact: false, fullPage: false },
  argTypes: { variant: { control: 'select', options: Object.keys(LOADING_ARTWORK) } },
  parameters: { controls: { include: ['variant', 'label', 'compact', 'fullPage'] } },
};
export default meta;
type Story = StoryObj<LoadingIndicator>;
export const Default: Story = { name: 'Na página' };
export const Compact: Story = { name: 'Compacto', args: { compact: true, variant: 'samvit' } };
export const FullPage: Story = {
  name: 'Tela inteira',
  args: { fullPage: true, variant: 'nandini' },
};
