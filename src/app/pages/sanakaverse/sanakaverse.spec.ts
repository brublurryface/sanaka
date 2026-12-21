import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTransloco, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of, Subject, throwError } from 'rxjs';

import {
  SanakaverseBooksPage,
  SanakaverseBooksService,
} from './data-access/sanakaverse-books.service';
import { Sanakaverse } from './sanakaverse';
import { SanakaverseBook } from './sanakaverse-book';

const books: readonly SanakaverseBook[] = [
  {
    id: 1,
    slug: 'samvit',
    title: 'Saṃvit',
    coverImageUrl: 'https://example.com/samvit.webp',
    coverImageAlt: 'Samvit diante de um portal',
  },
  {
    id: 2,
    slug: 'vasuki',
    title: 'Vāsuki',
  },
  {
    id: 3,
    slug: 'kalika',
    title: 'Kālikā',
    coverImageUrl: 'https://example.com/kalika.webp',
  },
  {
    id: 4,
    slug: 'bhu',
    title: 'Bhū',
    coverImageUrl: 'https://example.com/bhu.webp',
  },
];

function bookPage(page = 1, total = books.length): SanakaverseBooksPage {
  const start = (page - 1) * 12;
  return {
    books:
      total === books.length
        ? books
        : Array.from({ length: Math.min(12, total - start) }, (_, index) => ({
            id: start + index + 1,
            slug: `volume-${start + index + 1}`,
            title: `Volume ${start + index + 1}`,
          })),
    page,
    perPage: 12,
    total,
    totalPages: Math.ceil(total / 12),
  };
}

class MockSanakaverseBooksService {
  getBooks = vi.fn<(page?: number) => Observable<SanakaverseBooksPage>>((page = 1) =>
    of(bookPage(page)),
  );
}

class MockTranslocoLoader implements TranslocoLoader {
  getTranslation() {
    return of({
      sanakaverse: {
        hero: {
          eyebrow: 'Sanaka-loka',
          title: { line1: 'Biblioteca', line2: 'entre mundos' },
          intro: 'Livros flutuam onde histórias encontram passagem.',
          imageAlt: 'Mors writes while Saṃvit watches.',
        },
        collection: {
          eyebrow: 'Volumes em órbita',
          title: 'Escolha um livro',
          intro: 'Aproxime-se das capas.',
          ariaLabel: 'Livros de Sanaka-loka',
        },
        book: {
          open: 'Abrir volume',
          untitled: 'Volume sem título',
          unrevealed: 'Capa ainda não revelada',
        },
        loading: 'Alinhando os livros às estrelas…',
        empty: 'Nenhum livro publicado em Sanaka-loka no momento.',
        error: {
          title: 'A órbita se desfez.',
          retry: 'Tentar reunir os volumes',
        },
        pagination: {
          progress: 'Exibindo {{ shown }} de {{ total }} livros.',
          loadMore: 'Carregar mais livros',
          loading: 'Carregando livros…',
          error: 'Não foi possível carregar mais livros.',
          retry: 'Tentar novamente',
        },
      },
    });
  }
}

describe('Sanakaverse', () => {
  let fixture: ComponentFixture<Sanakaverse>;
  let booksService: MockSanakaverseBooksService;

  beforeEach(async () => {
    booksService = new MockSanakaverseBooksService();

    await TestBed.configureTestingModule({
      imports: [Sanakaverse],
      providers: [
        provideRouter([]),
        { provide: SanakaverseBooksService, useValue: booksService },
        provideTransloco({
          config: {
            availableLangs: ['pt-BR'],
            defaultLang: 'pt-BR',
            reRenderOnLangChange: true,
            prodMode: true,
          },
          loader: MockTranslocoLoader,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Sanakaverse);
  });

  it('should show Śabala only until the initial collection request completes', () => {
    const pending = new Subject<SanakaverseBooksPage>();
    booksService.getBooks.mockReturnValueOnce(pending);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-page-loading')?.getAttribute('data-variant')).toBe('sabala');
    expect(compiled.querySelector('.sanakaverse-grid')).toBeNull();

    pending.next(bookPage());
    pending.complete();
    fixture.detectChanges();

    expect(compiled.querySelector('app-page-loading')).toBeNull();
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(4);
  });

  it('should remove Śabala when the collection request fails', () => {
    const pending = new Subject<SanakaverseBooksPage>();
    booksService.getBooks.mockReturnValueOnce(pending);
    fixture.detectChanges();
    pending.error(new Error('offline'));
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-page-loading')).toBeNull();
    expect(compiled.querySelector('.sanakaverse-feedback[role="alert"] button')).not.toBeNull();
  });

  it('should show an explicit empty state for a successfully loaded empty collection', () => {
    booksService.getBooks.mockReturnValueOnce(of(bookPage(1, 0)));
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-page-loading')).toBeNull();
    expect(compiled.querySelector('.sanakaverse-feedback[role="status"]')?.textContent).toContain(
      'Nenhum livro publicado em Sanaka-loka',
    );
    expect(compiled.querySelector('.sanakaverse-grid')).toBeNull();
  });

  it('should render WordPress volumes as square covers that open internal posts in new tabs', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const renderedBooks = compiled.querySelectorAll('.sanakaverse-book');
    const links = compiled.querySelectorAll<HTMLAnchorElement>('.sanakaverse-book__link');
    const images = compiled.querySelectorAll<HTMLImageElement>('.sanakaverse-book__volume > img');
    const heroClasses = compiled.querySelector('.sanakaverse-hero')?.classList;

    expect(heroClasses?.contains('sanaka-atmosphere-hero')).toBe(true);
    expect(heroClasses?.contains('sanaka-atmosphere-hero--cinematic')).toBe(true);
    expect(
      compiled
        .querySelector<HTMLImageElement>('.sanakaverse-hero .sanaka-atmosphere-hero__image')
        ?.getAttribute('src'),
    ).toBe('/images/sanakaverse/sanakaverse-atmosphere-desktop.webp');
    expect(compiled.querySelector('.sanakaverse-hero .sanaka-editorial-intro')).not.toBeNull();
    expect(compiled.querySelectorAll('.sanakaverse-hero h1 span')).toHaveLength(2);
    expect(renderedBooks).toHaveLength(4);
    expect(images).toHaveLength(3);
    expect(images[0].getAttribute('src')).toBe('https://example.com/samvit.webp');
    expect(images[0].getAttribute('alt')).toBe('Samvit diante de um portal');
    expect(images[0].getAttribute('width')).toBe('1200');
    expect(images[0].getAttribute('height')).toBe('1200');
    expect(compiled.querySelectorAll('.sanakaverse-book__placeholder')).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/posts/samvit');
    expect(links[0].target).toBe('_blank');
    expect(links[0].rel).toBe('noopener');
  });

  it('should keep the stellar collection open without adding an empty-state card', () => {
    booksService.getBooks.mockReturnValueOnce(
      of({ ...bookPage(), books: [], total: 0, totalPages: 0 }),
    );

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.sanakaverse-empty')).toBeNull();
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(0);
    expect(compiled.textContent).toContain('Escolha um livro');
  });

  it('should offer a retry when WordPress cannot load the collection', () => {
    booksService.getBooks.mockReturnValueOnce(throwError(() => new Error('offline')));

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const retryButton = compiled.querySelector<HTMLButtonElement>(
      '.sanakaverse-feedback[role="alert"] button',
    );

    expect(retryButton).not.toBeNull();

    retryButton?.click();
    fixture.detectChanges();

    expect(booksService.getBooks).toHaveBeenCalledTimes(2);
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(4);
  });

  it('should reach all 101 books only as more pages are requested', () => {
    booksService.getBooks.mockImplementation((page = 1) => of(bookPage(page, 101)));
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(booksService.getBooks).toHaveBeenCalledExactlyOnceWith(1);
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(12);
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain('12 de 101');
    for (let page = 2; page <= 9; page++) {
      compiled.querySelector<HTMLButtonElement>('.sanakaverse-pagination button')?.click();
      fixture.detectChanges();
      expect(booksService.getBooks).toHaveBeenLastCalledWith(page);
      expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(Math.min(page * 12, 101));
    }
    expect(booksService.getBooks).toHaveBeenCalledTimes(9);
    expect(compiled.querySelector('.sanakaverse-pagination button')).toBeNull();
    expect(compiled.querySelectorAll('.sanakaverse-book__link')[100]?.getAttribute('href')).toBe(
      '/posts/volume-101',
    );
  });

  it('should retain books while loading and reject duplicate load-more clicks', () => {
    const pending = new Subject<SanakaverseBooksPage>();
    booksService.getBooks.mockReturnValueOnce(of(bookPage(1, 101))).mockReturnValueOnce(pending);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector<HTMLButtonElement>('.sanakaverse-pagination button');
    button?.click();
    button?.click();
    fixture.detectChanges();
    expect(booksService.getBooks).toHaveBeenCalledTimes(2);
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(12);
    expect(compiled.querySelector('.sanakaverse-grid')?.getAttribute('aria-busy')).toBe('true');
    expect(button?.disabled).toBe(true);
    expect(
      compiled
        .querySelector('app-loading-indicator')
        ?.classList.contains('loading-indicator--compact'),
    ).toBe(true);
    expect(compiled.querySelectorAll('.sanakaverse-pagination [role="status"]')).toHaveLength(1);
    const frame = compiled.querySelector('iframe');
    expect(frame?.getAttribute('src')).toBe('/loadings/sabala/hysteria/index.html');
    pending.next(bookPage(2, 101));
    pending.complete();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(24);
    expect(button?.disabled).toBe(false);
    expect(compiled.querySelector('app-loading-indicator')).toBeNull();
    expect(compiled.querySelector('iframe')).toBeNull();
    expect(frame?.isConnected).toBe(false);
  });

  it('should retry the failed next page without losing or duplicating previous books', () => {
    booksService.getBooks
      .mockReturnValueOnce(of(bookPage(1, 101)))
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValueOnce(of(bookPage(2, 101)));
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.sanakaverse-pagination button')?.click();
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(12);
    expect(compiled.querySelector('.sanakaverse-feedback[role="alert"]')).toBeNull();
    expect(compiled.querySelector('.sanakaverse-pagination [role="alert"]')).not.toBeNull();
    expect(compiled.querySelector('.sanakaverse-pagination button')?.textContent).toContain(
      'Tentar novamente',
    );
    compiled.querySelector<HTMLButtonElement>('.sanakaverse-pagination button')?.click();
    fixture.detectChanges();
    expect(booksService.getBooks.mock.calls.map(([page]) => page)).toEqual([1, 2, 2]);
    expect(compiled.querySelectorAll('.sanakaverse-book')).toHaveLength(24);
    expect(compiled.querySelector('.sanakaverse-pagination [role="alert"]')).toBeNull();
  });

  it('should cancel an unfinished page when leaving the library', () => {
    const pending = new Subject<SanakaverseBooksPage>();
    booksService.getBooks.mockReturnValueOnce(pending);
    fixture.detectChanges();
    expect(pending.observed).toBe(true);
    fixture.destroy();
    expect(pending.observed).toBe(false);
  });
});
