import { afterNextRender, Component, input, model, viewChild } from '@angular/core';
import { MatOption, MatSelect } from '@angular/material/select';

let nextExampleId = 0;
@Component({
  selector: 'app-select-example',
  imports: [MatOption, MatSelect],
  template: `
    <span [id]="labelId" class="sanaka-editorial-label" (click)="focusSelect(select)">
      {{ label() }}
    </span>
    <mat-select
      #select
      class="sanaka-select"
      [aria-labelledby]="labelId"
      panelClass="sanaka-select-panel"
      disableOptionCentering
      [disabled]="disabled()"
      [(value)]="value"
    >
      <mat-option value="">{{ emptyLabel() }}</mat-option>
      @for (option of options(); track option.value) {
        <mat-option [value]="option.value">{{ option.label }}</mat-option>
      }</mat-select
    ><output>Valor selecionado · {{ value() || emptyLabel() }}</output>
  `,
  styles: `
    :host {
      display: grid;
      gap: 0.65rem;
      max-inline-size: 28rem;
    }
  `,
})
export class SelectExample {
  readonly labelId = `catalog-category-label-${nextExampleId++}`;
  readonly options = input.required<readonly { label: string; value: string }[]>();
  readonly emptyLabel = input('Todas as categorias');
  readonly label = input('Categoria');
  readonly disabled = input(false);
  readonly value = model('');
  readonly initiallyOpen = input(false);
  private readonly select = viewChild.required(MatSelect);

  constructor() {
    afterNextRender(() => {
      if (this.initiallyOpen()) this.select().open();
    });
  }

  protected focusSelect(select: MatSelect): void {
    if (!select.disabled) select.focus();
  }
}
