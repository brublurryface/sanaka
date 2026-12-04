import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-study-number-field',
  imports: [TranslocoPipe],
  template: `
    <input
      #field
      [id]="inputId()"
      type="number"
      [value]="value()"
      [disabled]="disabled()"
      (input)="valueChange.emit(field.valueAsNumber)"
    />
    <div class="study-number-field__steps">
      <button
        type="button"
        tabindex="-1"
        [disabled]="disabled()"
        [attr.aria-label]="'matrix.studies.common.increaseNumber' | transloco"
        (click)="step(field, 1)"
      >
        <span
          class="study-number-field__arrow study-number-field__arrow--up"
          aria-hidden="true"
        ></span>
      </button>
      <button
        type="button"
        tabindex="-1"
        [disabled]="disabled()"
        [attr.aria-label]="'matrix.studies.common.decreaseNumber' | transloco"
        (click)="step(field, -1)"
      >
        <span
          class="study-number-field__arrow study-number-field__arrow--down"
          aria-hidden="true"
        ></span>
      </button>
    </div>
  `,
  styleUrl: './study-number-field.scss',
})
export class StudyNumberField {
  readonly inputId = input.required<string>();
  readonly value = input.required<number>();
  readonly disabled = input(false);
  readonly valueChange = output<number>();

  /** O campo nativo mantém os mesmos passos, inclusive ao usar o teclado. */
  step(field: HTMLInputElement, direction: 1 | -1): void {
    field.stepUp(direction);
    this.valueChange.emit(field.valueAsNumber);
    field.focus({ preventScroll: true });
  }
}
