import { PortabilityExample } from './components/portability';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'fundamentos-portabilidade',
  title: 'Fundamentos/Portabilidade',
  component: PortabilityExample,
  args: { theme: 'light' },
  argTypes: {
    theme: {
      name: 'Tema',
      options: ['light', 'dark'],
      control: { type: 'inline-radio', labels: { light: 'Claro', dark: 'Escuro' } },
    },
  },
} satisfies Meta<PortabilityExample>;
export const Default: StoryObj<PortabilityExample> = { name: 'Tema claro' };
export const Original: StoryObj<PortabilityExample> = {
  name: 'Tema escuro',
  args: { theme: 'dark' },
};
