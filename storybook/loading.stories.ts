import { LoadingGallery } from './components/loading';
import { LoadingState } from './components/indicator';
import { LOADING_ARTWORK } from '../src/app/shared/loading-indicator/loading-artwork';
import { translated } from './catalog-providers';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
const meta: Meta<LoadingState> = {
  id: 'avisos-carregamento',
  title: 'Avisos/Carregamento',
  component: LoadingState,
  args: { variant: 'vasuki', label: 'Carregando publicações', compact: false, fullPage: false },
  argTypes: { variant: { control: 'select', options: Object.keys(LOADING_ARTWORK) } },
  parameters: { controls: { include: ['variant', 'label', 'compact', 'fullPage'] } },
};
export default meta;
type Story = StoryObj<LoadingState>;
export const Default: Story = {
  name: 'Galeria de personagens',
  decorators: [translated, moduleMetadata({ imports: [LoadingGallery] })],
  render: () => ({ template: '<app-loading-gallery />' }),
  parameters: { controls: { disable: true }, copyComponent: LoadingGallery },
};
export const Compact: Story = {
  name: 'Sanaka-loka · Mais livros',
  args: { compact: true, variant: 'sabala', label: 'Carregando livros…' },
};
export const FullPage: Story = {
  name: 'Home · Tela inteira',
  args: {
    fullPage: true,
    variant: 'nandini',
    label: 'Carregando o santuário. Nandinī está sonhando.',
  },
};
