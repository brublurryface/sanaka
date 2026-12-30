import { ControlTokens } from './components/control-tokens';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'fundamentos-controles',
  title: 'Fundamentos/Controles',
  component: ControlTokens,
  parameters: { controls: { disable: true } },
} satisfies Meta<ControlTokens>;
export const Default: StoryObj<ControlTokens> = { name: 'Tokens em uso' };
