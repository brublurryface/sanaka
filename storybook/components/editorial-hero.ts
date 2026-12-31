import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { EditorialIntro } from '../../src/app/shared/editorial-hero/editorial-intro';

import { EditorialHero } from '../../src/app/shared/editorial-hero/editorial-hero';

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
        {{ introduction() || ('about.hero.intro' | transloco) }}
      </div>
    </section>
  `,
})
export class EditorialHeroExample {
  protected readonly titleId = 'editorial-title-' + ++nextExampleId;
  readonly introduction = input('');
  readonly variant = input.required<'default' | 'illustrated' | 'compact'>();
}
