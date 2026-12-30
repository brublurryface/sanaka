import { Component, signal, input, inject } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { translated } from './catalog-providers';
import { TranslocoService } from '@jsverse/transloco';
import { StudyWalkthrough } from '../src/app/pages/matrix/studies/shared/study-walkthrough';

@Component({
  selector: 'app-steps-example',
  imports: [StudyWalkthrough],
  template: ` <div class="matrix-study">
    <h2>Montagem de uma coleção</h2>
    <app-study-walkthrough
      [steps]="steps"
      [activeIndex]="active()"
      translationKey="catalog.steps"
      [complete]="done()"
      [locked]="locked()"
      (stepChange)="go($event)"
      (restart)="go(active())"
    >
      <button
        type="button"
        class="study-button"
        [disabled]="locked() || done()"
        (click)="done.set(true)"
      >
        {{ done() ? 'Concluída' : 'Concluir etapa' }}
      </button>
    </app-study-walkthrough>
  </div>`,
})
class StepsExample {
  readonly steps = ['choose', 'order', 'save'];
  readonly active = signal(0);
  readonly done = signal(false);
  readonly locked = input(false);
  constructor() {
    const language = inject(TranslocoService);
    language.setTranslation(
      {
        catalog: {
          steps: {
            choose: {
              title: 'Escolher',
              goal: 'Separe as peças da coleção.',
              next: 'Confirme a escolha para avançar.',
            },
            order: {
              title: 'Ordenar',
              goal: 'Defina a ordem de apresentação.',
              next: 'Confirme a ordem para avançar.',
            },
            save: {
              title: 'Finalizar',
              goal: 'Revise o conjunto.',
              next: 'Conclua a última etapa.',
            },
          },
        },
      },
      language.getActiveLang(),
      { merge: true },
    );
  }
  go(index: number) {
    this.active.set(index);
    this.done.set(false);
  }
}
export default {
  id: 'navegacao-etapas',
  title: 'Navegação/Etapas',
  component: StepsExample,
  decorators: [translated],
  args: { locked: false },
} satisfies Meta<StepsExample>;
export const Default: StoryObj<StepsExample> = { name: 'Demonstração' };
