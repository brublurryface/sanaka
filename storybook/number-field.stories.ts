import { Component, signal, input, computed } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { translated } from './catalog-providers';
import { StudyNumberField } from '../src/app/pages/matrix/studies/shared/study-number-field';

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
class NumberFieldExample {
  readonly quantity = signal(0);
  readonly disabled = input(false);
  readonly display = computed(() =>
    Number.isNaN(this.quantity()) ? 'Sem número' : this.quantity(),
  );
}
export default {
  id: 'controles-numero',
  title: 'Controles/Campo numérico',
  component: NumberFieldExample,
  decorators: [translated],
  args: { disabled: false },
} satisfies Meta<NumberFieldExample>;
export const Default: StoryObj<NumberFieldExample> = { name: 'Demonstração' };
