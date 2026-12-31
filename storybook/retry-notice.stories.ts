import { RetryNoticeExample } from './components/retry-notice';
import type { Meta, StoryObj } from '@storybook/angular-vite';
const meta: Meta<RetryNoticeExample> = {
  id: 'avisos-retentativa',
  title: 'Avisos/Retentativa',
  component: RetryNoticeExample,
  tags: ['autodocs'],
  args: {
    centered: false,
    message: 'Não foi possível carregar as publicações.',
    actionLabel: 'Tentar novamente',
  },
  parameters: {
    docs: {
      description: {
        component:
          'A página traduz a mensagem e a ação de `sanakaRetryNotice` e decide o que repetir ao receber `retryRequested`. Todas as telas usam o mesmo botão dourado. Artigo e Sanaka-loka centralizam o conjunto com `sanaka-retry-notice--centered`. Use Controls para editar a mensagem e o rótulo. O contador pertence apenas à demonstração e registra cada pedido sem acessar a rede.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<RetryNoticeExample>;

export const Default: Story = { name: 'Padrão' };

export const Centered: Story = {
  name: 'Centralizado',
  args: {
    centered: true,
    message: 'A órbita dos livros se desfez por um instante.',
    actionLabel: 'Tentar reunir os volumes',
  },
};
