import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { FormSubmit } from '../../src/app/shared/form-field/form-submit';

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
export class FormSubmitExample {
  readonly label = input.required<string>();
  readonly sent = signal(0);
  readonly pending = signal(false);
  readonly increment = (count: number) => count + 1;
  readonly sending = input(false);
}
