import { StudyFrameExample } from './components/study-frame';
import { translated, isolatedNavigation } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'composicoes-estudo',
  title: 'Composições/Estrutura de estudo',
  component: StudyFrameExample,
  decorators: [translated, isolatedNavigation],
} satisfies Meta<StudyFrameExample>;
export const Default: StoryObj<StudyFrameExample> = { name: 'Demonstração' };
