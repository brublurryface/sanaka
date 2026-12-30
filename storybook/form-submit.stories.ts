import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { FormSubmit } from '../src/app/shared/form-field/form-submit';

@Component({
  selector: 'app-form-submit-example',
  imports: [FormSubmit],
  template: `<form (submit)="$event.preventDefault(); pending.set(true)">
    <button sanakaFormSubmit [disabled]="sending() || pending()">
      {{ sending() || pending() ? 'Enviando' : label() }}
    </button>
    @if (pending() && !sending()) {
      <button
        type="button"
        class="sanaka-outlined-button"
        (click)="pending.set(false); sent.update(increment)"
      >
        Concluir simulação
      </button>
    }
    <p role="status">
      {{ pending() || sending() ? 'Aguardando resposta' : 'Envios simulados · ' + sent() }}
    </p>
  </form>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormSubmitExample {
  readonly label = input.required<string>();
  readonly sent = signal(0);
  readonly pending = signal(false);
  readonly increment = (count: number) => count + 1;
  readonly sending = input(false);
}

const meta: Meta<FormSubmitExample> = {
  id: 'controles-envio',
  title: 'Controles/Botão de envio',
  component: FormSubmitExample,
  tags: ['autodocs'],
  args: { label: 'Enviar mensagem', sending: false },
  parameters: {
    docs: {
      description: {
        component:
          'Contato e Newsletter usam `button[sanakaFormSubmit]`. O botão nativo envia o formulário e mantém a seta decorativa fora do nome acessível. A página fornece o texto traduzido, a posição e o estado desabilitado. Altere o rótulo em Controls ou use Tab para conferir o foco. Este exemplo não envia dados.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<FormSubmitExample>;

export const Default: Story = { name: 'Padrão' };
export const Sending: Story = { name: 'Enviando', args: { sending: true } };
