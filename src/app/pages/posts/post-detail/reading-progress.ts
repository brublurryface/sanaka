import {
  afterRenderEffect,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
} from '@angular/core';

/** Mede o corpo editorial pela área visível abaixo dos controles, compartilhada nos dois layouts. */
@Directive({
  selector: '[appReadingProgress]',
  exportAs: 'readingProgress',
  host: { '(window:scroll)': 'measure()', '(window:resize)': 'measure()' },
})
export class ReadingProgress {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly articleSlug = input.required<string>({ alias: 'appReadingProgress' });
  readonly readingElement = input.required<HTMLElement>();
  private readonly measured = linkedSignal({
    source: this.articleSlug,
    computation: (): number => 0,
  });
  readonly percent = this.measured.asReadonly();

  constructor() {
    // A leitura inicial e a observação só começam no navegador, após o DOM estar pronto.
    afterRenderEffect({
      read: (onCleanup) => {
        this.articleSlug();
        const content = this.readingElement();
        this.measure();
        const viewport = content.ownerDocument.defaultView;
        if (!viewport?.ResizeObserver) return;
        const observer = new viewport.ResizeObserver(() => this.measure());
        observer.observe(content);
        observer.observe(this.element.nativeElement);
        onCleanup(() => observer.disconnect());
      },
    });
  }

  protected measure(): void {
    const article = this.readingElement();
    const viewport = article.ownerDocument.defaultView;
    if (!viewport) return;
    const content = article.getBoundingClientRect();
    const start = Math.max(this.element.nativeElement.getBoundingClientRect().bottom, 0);
    const available = viewport.innerHeight - start;
    const distance = content.height - available;
    let progress = 0;
    if (content.height > 0 && available > 0) {
      if (distance > 0) {
        progress = Math.round(((start - content.top) / distance) * 100);
      } else if (Math.round(content.bottom) <= viewport.innerHeight) {
        // O fim visível de um artigo curto tolera o arredondamento subpixel da rolagem.
        progress = 100;
      }
    }
    this.measured.set(Math.min(100, Math.max(0, progress)));
  }
}
