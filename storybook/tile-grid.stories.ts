import { Component, signal, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'app-tile-grid-example',
  template: ` <div class="matrix-study">
    <ol class="matrix-study-tile-grid matrix-study-tile-grid--parcels" aria-label="Amostras">
      @for (item of items(); track $index) {
        <li>
          <button
            type="button"
            class="study-button matrix-study-tile-grid__tile matrix-study-tile-grid__tile--coin"
            [disabled]="disabled()"
            [class.matrix-study-tile-grid__tile--highlighted]="selected() === $index"
            [attr.aria-pressed]="selected() === $index"
            (click)="selected.set($index)"
          >
            <span>Nº {{ $index + 1 }}</span
            ><strong>{{ item }}</strong>
          </button>
        </li>
      } @empty {
        <li class="matrix-study-tile-grid__empty sanaka-empty-state">Sem amostras.</li>
      }
    </ol>
    <output>Seleção · {{ items()[selected()] ?? 'Nenhuma' }}</output>
  </div>`,
})
class TileGridExample {
  readonly items = input.required<string[]>();
  readonly selected = signal(-1);
  readonly disabled = input(false);
}
export default {
  id: 'dados-grade',
  title: 'Exibição de dados/Grade selecionável',
  component: TileGridExample,

  args: { items: ['Ametista', 'Quartzo', 'Jade', 'Ônix'], disabled: false },
} satisfies Meta<TileGridExample>;
export const Default: StoryObj<TileGridExample> = { name: 'Demonstração' };
