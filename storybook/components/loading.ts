import { Component, signal } from '@angular/core';

import { TranslocoPipe } from '@jsverse/transloco';
import { LoadingIndicator } from '../../src/app/shared/loading-indicator/loading-indicator';
import {
  LOADING_ARTWORK,
  type LoadingVariant,
} from '../../src/app/shared/loading-indicator/loading-artwork';

const examples = {
  nandini: { character: 'Nandinī', page: 'Home', labelKey: 'home.loading' },
  vasuki: { character: 'Vāsuki', page: 'Posts', labelKey: 'posts.loading' },
  maninaga: { character: 'Maṇināga', page: 'Leitura do post', labelKey: 'posts.detail.loading' },
  samvit: { character: 'Saṃvit', page: 'Sobre', labelKey: 'about.puzzle.loading' },
  sabala: { character: 'Śabala', page: 'Sanaka-loka', labelKey: 'sanakaverse.loading' },
} satisfies Record<LoadingVariant, { character: string; page: string; labelKey: string }>;

@Component({
  selector: 'app-loading-gallery',
  imports: [LoadingIndicator, TranslocoPipe],
  template: `
    <h1>Carregamento por página</h1>
    <p>Escolha uma arte para ver o indicador em funcionamento abaixo.</p>
    <div class="choices">
      @for (variant of variants; track variant) {
        <button
          type="button"
          class="sanaka-outlined-button"
          [attr.aria-pressed]="variant === selected()"
          (click)="selected.set(variant)"
        >
          <img [src]="artwork[variant].poster" alt="" />
          <strong>{{ examples[variant].character }}</strong>
          {{ examples[variant].page }}
        </button>
      }
    </div>
    @let example = examples[selected()];
    <h2>{{ example.character }} · {{ example.page }}</h2>
    <p>{{ example.labelKey | transloco }}</p>
    <app-loading-indicator [variant]="selected()" [label]="example.labelKey | transloco" />
  `,
  styles: `
    .sanaka-outlined-button[aria-pressed='true'] {
      color: var(--sanaka-bg);
      background: var(--sanaka-gold);
    }

    :host {
      display: block;
      max-width: 66rem;
      margin: auto;
    }
    .choices {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
      gap: 0.75rem;
      margin-block: 1rem;
    }
    .choices button {
      display: grid;
      justify-items: center;
      gap: 0.25rem;
      padding: 0.5rem;
    }
    img {
      width: 100%;
      height: 4rem;
      object-fit: contain;
    }
  `,
})
export class LoadingGallery {
  readonly examples = examples;
  readonly artwork = LOADING_ARTWORK;
  readonly variants = Object.keys(examples) as LoadingVariant[];
  readonly selected = signal<LoadingVariant>('vasuki');
}
