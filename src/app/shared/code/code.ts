import { Component, computed, input } from '@angular/core';
import type { CodeSource } from './code-source';

/** O Angular interpola o texto, inclusive quando o trecho contém marcação. */
@Component({
  selector: 'code[sanakaCode]',
  template: `@for (token of tokens(); track $index) {
    <span [class]="token.className">{{ token.text }}</span>
  }`,
})
export class Code {
  readonly source = input.required<CodeSource>();
  readonly tokens = computed(() => {
    const { text, tokens } = this.source();
    return tokens.map(({ start, end, className }) => ({ className, text: text.slice(start, end) }));
  });
}
