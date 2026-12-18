import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'div[sanakaEditorialIntro]',
  imports: [TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sanaka-atmosphere-shell' },
  template: `
    <p class="sanaka-editorial-label sanaka-atmosphere-copy-shadow">
      {{ prefix() + '.eyebrow' | transloco }}
    </p>
    <h1 [id]="titleId()">
      <span>{{ prefix() + '.title.line1' | transloco }}</span>
      <span class="sanaka-title-accent">{{ prefix() + '.title.line2' | transloco }}</span>
    </h1>
    <p class="sanaka-editorial-intro sanaka-atmosphere-copy-shadow"><ng-content /></p>
  `,
  styleUrl: './editorial-intro.scss',
})
export class EditorialIntro {
  readonly prefix = input.required<string>();
  readonly titleId = input.required<string>();
}
