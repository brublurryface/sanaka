import { Component, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { TranslocoPipe } from '@jsverse/transloco';
import { LoadingIndicator } from '../src/app/shared/loading-indicator/loading-indicator';
import {
  LOADING_ARTWORK,
  type LoadingVariant,
} from '../src/app/shared/loading-indicator/loading-artwork';
import { translated } from './catalog-providers';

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
  styleUrl: './example-choice.css',
  styles: `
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
class LoadingGallery {
  readonly examples = examples;
  readonly artwork = LOADING_ARTWORK;
  readonly variants = Object.keys(examples) as LoadingVariant[];
  readonly selected = signal<LoadingVariant>('vasuki');
}

const meta: Meta<LoadingIndicator> = {
  id: 'avisos-carregamento',
  title: 'Avisos/Carregamento',
  component: LoadingIndicator,
  args: { variant: 'vasuki', label: 'Carregando publicações', compact: false, fullPage: false },
  argTypes: { variant: { control: 'select', options: Object.keys(LOADING_ARTWORK) } },
  parameters: { controls: { include: ['variant', 'label', 'compact', 'fullPage'] } },
};
export default meta;
type Story = StoryObj<LoadingIndicator>;
export const Default: Story = {
  name: 'Galeria de personagens',
  decorators: [translated, moduleMetadata({ imports: [LoadingGallery] })],
  render: () => ({ template: '<app-loading-gallery />' }),
  parameters: { controls: { disable: true } },
};
export const Compact: Story = {
  name: 'Sanaka-loka · Mais livros',
  args: { compact: true, variant: 'sabala', label: 'Carregando livros…' },
};
export const FullPage: Story = {
  name: 'Home · Tela inteira',
  args: {
    fullPage: true,
    variant: 'nandini',
    label: 'Carregando o santuário. Nandinī está sonhando.',
  },
};
