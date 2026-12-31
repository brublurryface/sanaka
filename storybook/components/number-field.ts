import { Component, signal, input, computed } from '@angular/core';

import { StudyNumberField } from '../../src/app/pages/matrix/studies/shared/study-number-field';

@Component({
  selector: 'app-number-field-example',
  imports: [StudyNumberField],
  template: ` <div class="matrix-study">
    <div class="study-field">
      <label for="quantity">Quantidade</label>
      <app-study-number-field
        inputId="quantity"
        [value]="quantity()"
        [disabled]="disabled()"
        (valueChange)="quantity.set($event)"
      />
    </div>
    <p>
      <output for="quantity">Valor recebido · {{ display() }}</output>
    </p>
    <button
      class="study-text-button"
      type="button"
      (click)="quantity.set(0)"
      [disabled]="disabled()"
    >
      Zerar
    </button>
  </div>`,
})
export class NumberFieldExample {
  readonly quantity = signal(0);
  readonly disabled = input(false);
  readonly display = computed(() =>
    Number.isNaN(this.quantity()) ? 'Sem número' : this.quantity(),
  );
}
