/** Usa as mesmas cores de Components, com recortes fiéis e sem injetar HTML. */
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Code } from '../../../../shared/code/code';
import { StudySource } from './matrix-study-definition';

@Component({
  selector: 'app-study-source-code',
  host: { class: 'code-window__viewport' },
  imports: [TranslocoPipe, Code],
  template: `<pre
    class="code-window__snippet"
    tabindex="0"
    [attr.aria-label]="source().titleKey | transloco"
  ><code sanakaCode [source]="source()"></code></pre>`,
})
export class StudySourceCode {
  readonly source = input.required<StudySource>();
}
