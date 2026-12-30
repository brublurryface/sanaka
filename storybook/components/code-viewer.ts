import { Component, signal } from '@angular/core';

import { OBOLO_SOURCES } from '../../src/app/pages/matrix/studies/obolos/obolos-source.generated';
import {
  MatrixCodeExplorerFrame,
  MatrixCodeSnippet,
} from '../../src/app/pages/matrix/code-explorer-frame/code-explorer-frame';
import { StudySourceCode } from '../../src/app/pages/matrix/studies/shared/study-source-code';

@Component({
  selector: 'app-code-viewer-example',
  imports: [MatrixCodeExplorerFrame, MatrixCodeSnippet, StudySourceCode],
  template: ` <section
      class="code-explorer matrix-code-explorer"
      aria-labelledby="code-title"
      appMatrixCodeExplorerFrame
      [slides]="slides"
      [activeSlide]="slides[active()]"
      language="TypeScript"
      paginationKey="matrix.exhibit.code.pagination"
      (previousRequested)="move(-1)"
      (nextRequested)="move(1)"
      (slideRequested)="active.set($event)"
    >
      <h2 id="code-title">Trechos de TypeScript</h2>
      @for (slide of slides; track slide.index) {
        <pre [appMatrixCodeSnippet]="slide.index"><code>{{slide.text}}</code></pre>
      }
    </section>
    <details class="matrix-code-explorer">
      <summary>Ver trecho ativo com realce de sintaxe</summary>
      <app-study-source-code [source]="slides[active()]" />
    </details>`,
})
export class CodeViewerExample {
  readonly slides = OBOLO_SOURCES.slice(0, 3);
  readonly active = signal(0);
  move(delta: number) {
    this.active.update((i) => (i + delta + this.slides.length) % this.slides.length);
  }
}
