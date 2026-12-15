import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { EditorialHero } from '../src/app/shared/editorial-hero/editorial-hero';

let nextExampleId = 0;

@Component({
  selector: 'app-editorial-hero-example',
  imports: [EditorialHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      sanakaEditorialHero
      [image]="variant() === 'default' ? null : artwork"
      [compact]="variant() === 'compact'"
      [attr.aria-labelledby]="titleId"
    >
      <div class="sanaka-atmosphere-shell">
        <p class="sanaka-editorial-label">Matrix</p>
        <h1 [id]="titleId">{{ heading() }}</h1>
        <p class="intro">{{ intro() }}</p>
        <a href="https://sanaka.com.br/matrix">Explorar a Matrix</a>
      </div>
    </section>
  `,
  styleUrl: './editorial-hero.scss',
})
class EditorialHeroExample {
  protected readonly titleId = 'editorial-title-' + ++nextExampleId;
  readonly heading = input.required<string>();
  readonly intro = input.required<string>();
  readonly variant = input.required<'default' | 'illustrated' | 'compact'>();
  protected readonly artwork = {
    src: '/images/matrix/components/components-atmosphere-desktop.webp',
    width: 1942,
    height: 809,
    alt: '',
  };
}

const meta: Meta<EditorialHeroExample> = {
  id: 'editorial-cabecalho',
  title: 'Editorial/Cabeçalho',
  component: EditorialHeroExample,
  parameters: { layout: 'fullscreen' },
  args: {
    heading: 'Estudos de componentes',
    intro: 'Explore como os componentes de Sanaka compartilham dados e respondem às suas ações.',
    variant: 'default',
  },
};
export default meta;
type Story = StoryObj<EditorialHeroExample>;
export const Default: Story = { name: 'Arte padrão' };
export const Illustrated: Story = { name: 'Arte personalizada', args: { variant: 'illustrated' } };
export const Compact: Story = { name: 'Compacto', args: { variant: 'compact' } };
