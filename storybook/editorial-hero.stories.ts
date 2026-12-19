import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideTransloco, TranslocoPipe } from '@jsverse/transloco';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { translocoConfig } from '../src/app/core/i18n/transloco.config';
import { EditorialIntro } from '../src/app/shared/editorial-hero/editorial-intro';

import { EditorialHero } from '../src/app/shared/editorial-hero/editorial-hero';

let nextExampleId = 0;

@Component({
  selector: 'app-editorial-hero-example',
  imports: [EditorialHero, EditorialIntro, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      sanakaEditorialHero
      [image]="
        variant() === 'illustrated'
          ? {
              src: '/images/about/about-atmosphere-desktop.webp',
              width: 1942,
              height: 809,
              alt: 'about.hero.imageAlt' | transloco,
            }
          : null
      "
      [compact]="variant() === 'compact'"
      [attr.aria-labelledby]="titleId"
    >
      <div sanakaEditorialIntro prefix="about.hero" [titleId]="titleId">
        {{ 'about.hero.intro' | transloco }}
      </div>
    </section>
  `,
})
class EditorialHeroExample {
  protected readonly titleId = 'editorial-title-' + ++nextExampleId;
  readonly variant = input.required<'default' | 'illustrated' | 'compact'>();
}

const meta: Meta<EditorialHeroExample> = {
  id: 'editorial-cabecalho',
  title: 'Editorial/Cabeçalho',
  component: EditorialHeroExample,
  decorators: [
    applicationConfig({
      providers: [provideHttpClient(), provideTransloco(translocoConfig)],
    }),
  ],
  parameters: { layout: 'fullscreen', controls: { include: ['variant'] } },
  argTypes: { variant: { control: 'select', options: ['default', 'illustrated', 'compact'] } },
  args: {
    variant: 'default',
  },
};
export default meta;
type Story = StoryObj<EditorialHeroExample>;
export const Default: Story = { name: 'Arte padrão' };
export const Illustrated: Story = { name: 'Arte personalizada', args: { variant: 'illustrated' } };
export const Compact: Story = { name: 'Compacto', args: { variant: 'compact' } };
