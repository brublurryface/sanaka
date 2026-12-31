import { Foundations } from './components/foundations';
import type { Meta, StoryObj } from '@storybook/angular-vite';

export default {
  component: Foundations,
  id: 'fundamentos-identidade',
  title: 'Fundamentos/Identidade',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export const Default: StoryObj = {
  name: 'Paleta, tipos e medidas',
};
