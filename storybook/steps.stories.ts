import { StepsExample } from './components/steps';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'navegacao-etapas',
  title: 'Navegação/Etapas',
  component: StepsExample,
  decorators: [translated],
  args: { locked: false },
} satisfies Meta<StepsExample>;
export const Default: StoryObj<StepsExample> = { name: 'Demonstração' };
