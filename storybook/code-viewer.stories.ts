import { CodeViewerExample } from './components/code-viewer';
import { translated } from './catalog-providers';
import type { Meta, StoryObj } from '@storybook/angular-vite';
export default {
  id: 'dados-codigo',
  title: 'Exibição de dados/Explorador de código',
  component: CodeViewerExample,
  decorators: [translated],
} satisfies Meta<CodeViewerExample>;
export const Default: StoryObj<CodeViewerExample> = { name: 'Demonstração' };
