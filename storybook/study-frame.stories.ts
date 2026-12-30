import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { translated, isolatedNavigation } from './catalog-providers';
import { OBOLO_SOURCES } from '../src/app/pages/matrix/studies/obolos/obolos-source.generated';
import { runOboloChecks } from '../src/app/pages/matrix/studies/obolos/obolo-checks';
import { MatrixStudyFrame } from '../src/app/pages/matrix/studies/shared/matrix-study-frame';
import { StudyNumberField } from '../src/app/pages/matrix/studies/shared/study-number-field';

@Component({
  selector: 'app-study-frame-example',
  imports: [MatrixStudyFrame, StudyNumberField],
  template: ` <h2>O que muda dentro da estrutura?</h2>
    <p>
      Troque a atividade projetada. O cabeçalho, o código e as verificações continuam os mesmos.
    </p>
    <button class="sanaka-outlined-button" type="button" (click)="swap()">
      {{ interactive() ? 'Mostrar lista' : 'Consultar por posição' }}
    </button>
    <p id="catalog-destination" tabindex="-1" role="status">
      Modelo de estudo · Os destinos externos à demonstração aparecem aqui.
    </p>
    <app-matrix-study-frame
      [study]="study"
      [sources]="sources"
      [checks]="checks()"
      (runChecks)="checks.set(run())"
    >
      <div id="activity" tabindex="-1">
        @if (interactive()) {
          <div class="study-field">
            <label for="position">Posição na lista de amostra</label>
            <app-study-number-field
              inputId="position"
              [value]="position()"
              (valueChange)="position.set($event)"
            />
          </div>
          <output for="position">{{ items[position()] ?? 'Posição fora da lista' }}</output>
        } @else {
          <ol start="0">
            @for (item of items; track item) {
              <li>{{ item }}</li>
            }
          </ol>
        }
        <button class="study-text-button" type="button" (click)="interactive.set(!interactive())">
          Trocar atividade
        </button>
      </div>
    </app-matrix-study-frame>`,
})
class StudyFrameExample {
  readonly interactive = signal(true);
  swap() {
    this.interactive.set(!this.interactive());
    const activity = document.getElementById('activity');
    activity?.focus();
    activity?.scrollIntoView();
  }
  readonly study = { id: 'obolos', topics: ['collections'], investigations: ['empty'] } as const;
  readonly sources = OBOLO_SOURCES;
  readonly run = runOboloChecks;
  readonly checks = signal<ReturnType<typeof runOboloChecks>>([]);
  readonly items = ['Jade', 'Quartzo', 'Ametista'];
  readonly position = signal(0);
}
export default {
  id: 'composicoes-estudo',
  title: 'Composições/Estrutura de estudo',
  component: StudyFrameExample,
  decorators: [translated, isolatedNavigation],
} satisfies Meta<StudyFrameExample>;
export const Default: StoryObj<StudyFrameExample> = { name: 'Demonstração' };
