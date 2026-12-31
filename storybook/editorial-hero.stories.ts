import { EditorialHeroExample } from './components/editorial-hero';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
const meta: Meta<EditorialHeroExample> = {
  id: 'editorial-cabecalho',
  title: 'Editorial/Cabeçalho',
  component: EditorialHeroExample,
  decorators: [translated],
  parameters: { layout: 'fullscreen', controls: { include: ['variant', 'introduction'] } },
  argTypes: { variant: { control: 'select', options: ['default', 'illustrated', 'compact'] } },
  args: {
    introduction: '',
    variant: 'default',
  },
};
export default meta;
type Story = StoryObj<EditorialHeroExample>;
export const Default: Story = { name: 'Arte padrão' };
export const Illustrated: Story = { name: 'Arte personalizada', args: { variant: 'illustrated' } };
export const Compact: Story = { name: 'Compacto', args: { variant: 'compact' } };
