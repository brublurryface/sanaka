import { NumberFieldExample } from './components/number-field';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'controles-numero',
  title: 'Controles/Campo numérico',
  component: NumberFieldExample,
  decorators: [translated],
  args: { disabled: false },
} satisfies Meta<NumberFieldExample>;
export const Default: StoryObj<NumberFieldExample> = { name: 'Demonstração' };
