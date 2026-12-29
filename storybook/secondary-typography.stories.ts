import type { Meta, StoryObj } from '@storybook/angular-vite';

interface Examples {
  description: string;
  help: string;
  empty: string;
  counter: string;
  metadata: string;
  success: string;
  error: string;
}

const meta: Meta<Examples> = {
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
  render: (props) => ({
    props,
    template: `
      <dl>
        <dt>Descrição</dt><dd class="sanaka-description">{{ description }}</dd>
        <dt>Instrução</dt><dd class="sanaka-supporting-text">{{ help }}</dd>
        <dt>Lista vazia</dt><dd class="sanaka-empty-state">{{ empty }}</dd>
        <dt>Contador</dt><dd class="sanaka-counter">{{ counter }}</dd>
        <dt>Metadados</dt><dd class="sanaka-metadata">{{ metadata }}</dd>
        <dt>Metadados compactos</dt><dd class="sanaka-metadata sanaka-metadata--compact">{{ metadata }}</dd>
        <dt>Confirmação</dt><dd class="sanaka-feedback sanaka-feedback--success">{{ success }}</dd>
        <dt>Erro de envio</dt><dd class="sanaka-feedback sanaka-feedback--error">{{ error }}</dd>
      </dl>
    `,
    styles: [
      `
      dl {max-width: 36rem; margin: 0; overflow-wrap: anywhere}
      dt {color: var(--sanaka-gold-soft); font-weight: 700}
      dd {margin: .25rem 0 1.25rem}
    `,
    ],
  }),
};
export default meta;
export const Comparison: StoryObj<Examples> = { name: 'Comparação' };
