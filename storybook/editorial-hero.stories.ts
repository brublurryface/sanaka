import { provideLocationMocks } from '@angular/common/testing';
import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { translocoConfig } from '../src/app/core/i18n/transloco.config';
import { ExperimentIntro } from '../src/app/pages/matrix/experiment-intro/experiment-intro';

import { EditorialHero } from '../src/app/shared/editorial-hero/editorial-hero';

let nextExampleId = 0;

@Component({
  selector: 'app-editorial-hero-example',
  imports: [EditorialHero, ExperimentIntro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      sanakaEditorialHero
      [image]="variant() === 'default' ? null : artwork"
      [compact]="variant() === 'compact'"
      [attr.aria-labelledby]="titleId"
    >
      <div
        sanakaExperimentIntro
        prefix="matrix.header"
        [titleId]="titleId"
        route="/matrix/components"
        fragment="component-exhibit"
      ></div>
    </section>
  `,
})
class EditorialHeroExample {
  protected readonly titleId = 'editorial-title-' + ++nextExampleId;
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
  decorators: [
    applicationConfig({
      providers: [
        provideHttpClient(),
        provideTransloco(translocoConfig),
        provideRouter([{ path: '**', children: [] }]),
        provideLocationMocks(),
      ],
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
