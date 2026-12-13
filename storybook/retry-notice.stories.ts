import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { RetryNotice } from '../src/app/shared/retry-notice/retry-notice';

@Component({
  selector: 'app-retry-notice-example',
  imports: [RetryNotice],
  template: `
    <div
      sanakaRetryNotice
      [class.sanaka-retry-notice--centered]="centered()"
      [message]="message()"
      [actionLabel]="actionLabel()"
      (retryRequested)="attempts.update(increment)"
    ></div>
    <p role="status">Tentativas solicitadas: {{ attempts() }}</p>
  `,
  styles: `
    :host {
      display: block;
    }

    [role='status'] {
      margin: 2rem 0 0;
      color: var(--sanaka-ivory-muted);
      font-size: var(--sanaka-type-interface-meta-size);
    }

    .sanaka-retry-notice--centered + [role='status'] {
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RetryNoticeExample {
  readonly centered = input(false);
  readonly message = input.required<string>();
  readonly actionLabel = input.required<string>();
  protected readonly attempts = signal(0);
  protected readonly increment = (value: number) => value + 1;
}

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
