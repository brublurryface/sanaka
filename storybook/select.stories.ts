import { afterNextRender, Component, input, model, viewChild } from '@angular/core';
import { MatOption, MatSelect } from '@angular/material/select';
import type { Meta, StoryObj } from '@storybook/angular-vite';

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
class SelectExample {
  readonly labelId = `catalog-category-label-${nextExampleId++}`;
  readonly options = input.required<{ label: string; value: string }[]>();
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

const meta: Meta<SelectExample> = {
  title: 'Controles/Seletor',
  component: SelectExample,
  args: {
    options: [
      { value: 'canalizacoes', label: 'Canalizações Astrais' },
      { value: 'sanaka', label: 'Sanaka Bruna' },
    ],
    label: 'Categoria',
    emptyLabel: 'Todas as categorias',
    disabled: false,
    value: '',
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Seletor de opções usado em Posts, Jogo e Padaria. O campo aplica `sanaka-select` e o painel usa `panelClass="sanaka-select-panel"`. Associe o rótulo com `aria-labelledby` e mantenha `disableOptionCentering`. A tela fornece as opções e decide o que acontece ao selecionar.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<SelectExample>;

export const Default: Story = {
  name: 'Padrão',
};

export const Selected: Story = {
  name: 'Com seleção',
  args: { value: 'canalizacoes' },
};

export const Open: Story = {
  name: 'Painel aberto',
  args: { initiallyOpen: true },
};

export const Disabled: Story = {
  name: 'Desabilitado',
  args: { disabled: true },
};
