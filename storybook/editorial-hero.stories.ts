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
      [image]="illustrated() ? artwork : null"
      [attr.aria-labelledby]="titleId"
    >
      <div class="sanaka-atmosphere-shell">
        <p class="sanaka-editorial-label">Matrix</p>
        <h1 [id]="titleId">{{ heading() }}</h1>
      </div>
    </section>
  `,
})
class EditorialHeroExample {
  protected readonly titleId = 'editorial-title-' + ++nextExampleId;
  readonly heading = input.required<string>();
  readonly illustrated = input.required<boolean>();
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
  tags: ['autodocs'],
  args: { heading: 'Estudos de componentes', illustrated: true },
  parameters: {
    docs: {
      description: {
        component:
          'Use sanakaEditorialHero em header ou section. A página associa o título por aria-labelledby e fornece a arte com dimensões e alternativa textual. A arte deste exemplo é decorativa. mobileSrc permite outra composição até 700 px. Passe null para omitir a arte.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<EditorialHeroExample>;
export const Illustrated: Story = { name: 'Com arte' };
export const Neutral: Story = { name: 'Sem arte', args: { illustrated: false } };
