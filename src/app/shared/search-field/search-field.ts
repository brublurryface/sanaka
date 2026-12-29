import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/** A página mantém o valor e decide quando consultar. Limpar nunca submete o formulário. */
@Component({
  selector: 'div[sanakaSearch]',
  imports: [TranslocoPipe],
  host: { class: 'sanaka-search' },
  template: `
    <ng-content select="input[type=search]" />
    @if (canClear()) {
      <button
        type="button"
        class="sanaka-search__clear"
        [attr.aria-label]="'common.actions.clearSearch' | transloco"
        [attr.aria-controls]="field().id"
        (click)="clear()"
      ></button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchField {
  readonly field = input.required<HTMLInputElement>();
  readonly canClear = input(true);
  readonly cleared = output<void>();

  protected clear(): void {
    this.cleared.emit();
    this.field().focus();
  }
}
