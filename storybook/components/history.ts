import { Component, input, inject } from '@angular/core';

import { TranslocoService } from '@jsverse/transloco';
import { StudyHistory } from '../../src/app/pages/matrix/studies/shared/study-history';
import { StudyStepViewer } from '../../src/app/pages/matrix/studies/shared/study-step-viewer';

@Component({
  selector: 'app-history-example',
  imports: [StudyStepViewer],
  template: ` <div class="matrix-study">
    <p class="sanaka-counter">Versão {{ history.index() + 1 }} de {{ history.length() }}</p>
    <app-study-step-viewer [history]="history" [playback]="playback()" />
    <button class="study-text-button" type="button" (click)="history.replace(versions)">
      Voltar ao início
    </button>
  </div>`,
})
export class HistoryExample {
  readonly playback = input(true);
  readonly versions = ['Rascunho', 'Em revisão', 'Publicado'].map((status) => ({
    state: { status },
    explanationKey: 'catalog.events.version',
    parameters: { status },
  }));
  readonly history = new StudyHistory(this.versions[0]);
  constructor() {
    const language = inject(TranslocoService);
    language.setTranslation(
      {
        catalog: {
          events: { version: 'Situação do texto · {{status}}' },
          technicalEvents: {
            version: 'O histórico preserva o campo status com o valor {{status}}.',
          },
        },
      },
      language.getActiveLang(),
      { merge: true },
    );
    this.history.replace(this.versions);
  }
}
