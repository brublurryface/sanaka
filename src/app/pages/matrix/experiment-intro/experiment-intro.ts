import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'div[sanakaExperimentIntro]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe],
  host: { class: 'sanaka-atmosphere-shell' },
  templateUrl: './experiment-intro.html',
  styleUrl: './experiment-intro.scss',
})
export class ExperimentIntro {
  readonly prefix = input.required<string>();
  readonly titleId = input.required<string>();
  readonly route = input.required<string>();
  readonly fragment = input.required<string>();
}
