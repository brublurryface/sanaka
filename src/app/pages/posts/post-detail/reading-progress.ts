import {
  afterRenderEffect,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
} from '@angular/core';

/** Mede quanto do corpo editorial já chegou à tela e quando os controles passam da capa. */
@Directive({
  selector: '[appReadingProgress]',
  exportAs: 'readingProgress',
  host: {
    '(window:scroll)': 'measure()',
    '(window:resize)': 'measure()',
    '[class.post-detail__threshold--past-cover]': 'pastCover()',
    '[class.sanaka-atmosphere-copy-shadow]': '!pastCover()',
  },
})
export class ReadingProgress {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly articleSlug = input.required<string>({ alias: 'appReadingProgress' });
  readonly readingElement = input.required<HTMLElement>();
  readonly readingCover = input.required<HTMLElement>();
  private readonly measured = linkedSignal({
    source: this.articleSlug,
    computation: () => ({ percent: 0, pastCover: false }),
  });
  readonly percent = computed(() => this.measured().percent);
  protected readonly pastCover = computed(() => this.measured().pastCover);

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
        observer.observe(this.readingCover());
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
    const controls = this.element.nativeElement.getBoundingClientRect();
    const cover = this.readingCover().getBoundingClientRect();
    // A borda inferior da tela é a frente de leitura. Arredonda só a distância em pixels
    // para tolerar posições fracionárias sem completar antes de o fim do texto aparecer.
    const remaining = Math.round(content.bottom - viewport.innerHeight);
    const progress =
      content.height > 0 ? Math.floor(((content.height - remaining) * 100) / content.height) : 0;
    this.measured.set({
      percent: Math.min(100, Math.max(0, progress)),
      pastCover: cover.bottom <= controls.top,
    });
  }
}
