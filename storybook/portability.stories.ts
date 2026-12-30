import { PortabilityExample } from './components/portability';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'fundamentos-portabilidade',
  title: 'Fundamentos/Portabilidade',
  component: PortabilityExample,
  args: { garden: true },
  argTypes: { garden: { name: 'Tema Jardim', control: 'boolean' } },
} satisfies Meta<PortabilityExample>;
export const Default: StoryObj<PortabilityExample> = { name: 'Tema Jardim' };
export const Original: StoryObj<PortabilityExample> = {
  name: 'Tema Sanaka',
  args: { garden: false },
};
