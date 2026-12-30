import { Component, input, signal } from '@angular/core';

/** Composição exclusiva do catálogo. As regras e controles vêm da aplicação. */
@Component({
  selector: 'app-comparison',
  host: { '(input)': 'manual()', '(submit)': 'manual()', '(click)': 'onClick($event)' },
  template: ` <article>
    <p class="sanaka-editorial-label">{{ context() }}</p>
    <h2>{{ question() }}</h2>
    <p class="sanaka-description">{{ instruction() }}</p>
    <div class="actions">
      <button type="button" class="sanaka-outlined-button" (click)="advance()">
        @if (index() === steps().length) {
          Recomeçar demonstração
        } @else {
          Passo {{ index() + 1 }} de {{ steps().length }} · {{ steps()[index()].action }}
        }
      </button>
      <span aria-live="polite">{{
        index()
          ? steps()[index() - 1].note
          : 'Siga o passo a passo ou experimente os controles abaixo.'
      }}</span>
    </div>
    <ng-content select="[controls]" />
    <div class="results" aria-live="polite">
      <section>
        <h3>{{ left() }}</h3>
        <ng-content select="[first]" />
      </section>
      <section>
        <h3>{{ right() }}</h3>
        <ng-content select="[second]" />
      </section>
    </div>
    <ng-content />
  </article>`,
  styles: `
    article {
      max-width: 64rem;
      margin: clamp(0.5rem, 4vw, 3rem) auto;
      display: grid;
      gap: 1.25rem;
      grid-template-columns: minmax(0, 1fr);
    }
    h2,
    h3,
    p {
      margin: 0;
    }
    h2 {
      font: 500 clamp(2rem, 5vw, 3.5rem)/1.1 var(--sanaka-font-display);
    }
    .actions {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }
    .actions span {
      flex: 1 1 16rem;
      color: var(--sanaka-ivory-muted);
    }
    .results {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: 1rem;
    }
    section {
      background: var(--sanaka-surface);
      padding: 1.25rem;
      overflow-wrap: anywhere;
      border-inline-start: 2px solid var(--sanaka-gold);
    }
    h3 {
      color: var(--sanaka-gold-soft);
      margin-bottom: 0.75rem;
      font: 500 1.15rem/1.4 var(--sanaka-font-body);
    }
  `,
})
export class Comparison {
  readonly steps = input.required<readonly { action: string; note: string; run: () => void }[]>();
  readonly index = signal(0);
  manual() {
    this.index.set(0);
  }
  onClick(event: MouseEvent) {
    if (
      event.target instanceof Element &&
      event.target.closest('button') &&
      !event.target.closest('.actions')
    )
      this.manual();
  }
  advance() {
    const next = this.index() === this.steps().length ? 0 : this.index();
    this.steps()[next].run();
    this.index.set(next + 1);
  }
  readonly context = input.required<string>();
  readonly question = input.required<string>();
  readonly instruction = input.required<string>();
  readonly left = input.required<string>();
  readonly right = input.required<string>();
}
