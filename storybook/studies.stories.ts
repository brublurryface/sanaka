import type { Meta, StoryObj } from '@storybook/angular-vite';
import { ObolosLab } from '../src/app/pages/matrix/studies/obolos/obolos-lab';
import { translated, isolatedNavigation } from './catalog-providers';

export default {
  id: 'matrix-estudos',
  title: 'Matrix/Estudos',
  component: ObolosLab,
  decorators: [translated, isolatedNavigation],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<ObolosLab>;
export const Default: StoryObj<ObolosLab> = { name: 'Grade, etapas, histórico e código' };
