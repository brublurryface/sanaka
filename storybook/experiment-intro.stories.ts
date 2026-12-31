import { ExperimentIntroExample } from './components/experiment-intro';
import { translated, isolatedNavigation } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'editorial-experimento',
  title: 'Editorial/Introdução de experimento',
  component: ExperimentIntroExample,
  decorators: [translated, isolatedNavigation],
  args: { compact: true },
} satisfies Meta<ExperimentIntroExample>;
export const Default: StoryObj<ExperimentIntroExample> = { name: 'Demonstração' };
