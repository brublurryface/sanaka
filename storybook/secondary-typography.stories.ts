import type { Meta, StoryObj } from '@storybook/angular-vite';

import { SecondaryTypography } from './components/secondary-typography';
const meta: Meta<SecondaryTypography> = {
  component: SecondaryTypography,
  id: 'tipografia-e-estados-textos-secundarios',
  title: 'Tipografia e estados/Textos secundários',
  parameters: {
    docs: {
      description: {
        component:
          'Compare as classes usadas pela aplicação. Edite os textos em Controls para verificar quebras de linha. A página define o alinhamento, o espaçamento externo e quando anunciar mudanças.',
      },
    },
  },
  tags: ['autodocs'],
  args: {
    description: 'Explore os estudos e acompanhe cada etapa da experiência.',
    help: 'Escolha um índice para consultar a posição de uma moeda.',
    empty: 'Nenhuma publicação encontrada.',
    counter: 'Exibindo 6 de 12 livros.',
    metadata: '21 de dezembro de 2026 · 4 min de leitura',
    success: 'Mensagem enviada.',
    error: 'Não foi possível enviar a mensagem.',
  },
};
export default meta;
export const Comparison: StoryObj<SecondaryTypography> = { name: 'Comparação' };
