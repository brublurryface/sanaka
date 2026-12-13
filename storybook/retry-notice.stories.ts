import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { RetryNotice, type RetryAppearance } from '../src/app/shared/retry-notice/retry-notice';

@Component({
  selector: 'app-retry-notice-example',
  imports: [RetryNotice],
  template: `
    <div
      sanakaRetryNotice
      [appearance]="appearance()"
      [message]="message()"
      [actionLabel]="actionLabel()"
      (retryRequested)="attempts.update(increment)"
    ></div>
    <p role="status">Tentativas solicitadas: {{ attempts() }}</p>
  `,
  styles: `
    :host {
      display: block;
      max-inline-size: 30rem;
    }

    [data-appearance='surface'] {
      display: grid;
      justify-items: center;
      gap: 2rem;
    }

    [data-appearance='surface'],
    [data-appearance='centered'] {
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RetryNoticeExample {
  readonly appearance = input.required<RetryAppearance>();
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
    appearance: 'outlined',
    message: 'Não foi possível carregar as publicações.',
    actionLabel: 'Tentar novamente',
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outlined', 'text', 'centered', 'panel', 'surface'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A página traduz a mensagem e a ação de `sanakaRetryNotice` e decide o que repetir ao receber `retryRequested`. Neste exemplo o contador registra cada pedido sem acessar a rede.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<RetryNoticeExample>;

export const Archive: Story = { name: 'Publicações' };
export const Categories: Story = {
  name: 'Categorias',
  args: { appearance: 'text', message: 'Não foi possível carregar as categorias.' },
};
export const LoadMore: Story = {
  name: 'Carregar mais',
  args: { message: 'Não foi possível carregar mais publicações.' },
};
export const Books: Story = {
  name: 'Sanaka-loka',
  args: {
    appearance: 'surface',
    message: 'A órbita dos livros se desfez por um instante.',
    actionLabel: 'Tentar reunir os volumes',
  },
};
export const Article: Story = {
  name: 'Artigo',
  args: { appearance: 'centered', message: 'Não foi possível abrir esta publicação.' },
};
export const Puzzle: Story = {
  name: 'Sobre',
  args: { appearance: 'panel', message: 'As peças não puderam ser reunidas agora.' },
};
