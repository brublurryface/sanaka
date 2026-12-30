import { Component, signal, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { translated, isolatedNavigation } from './catalog-providers';
import { ExperimentIntro } from '../src/app/pages/matrix/experiment-intro/experiment-intro';
import { EditorialHero } from '../src/app/pages/matrix/../../shared/editorial-hero/editorial-hero';

@Component({
  selector: 'app-experiment-intro-example',
  imports: [ExperimentIntro, EditorialHero],
  template: ` <p role="status" id="catalog-destination" tabindex="-1">
      O retorno mostra o endereço de destino neste espaço.
    </p>
    <section sanakaEditorialHero [compact]="compact()" aria-labelledby="sample-title">
      <div
        sanakaExperimentIntro
        [prefix]="rest() ? 'matrix.rest.header' : 'matrix.header'"
        titleId="sample-title"
        [route]="rest() ? '/matrix/rest-api' : '/matrix/components'"
        fragment="sample"
      ></div>
    </section>
    <button type="button" class="sanaka-outlined-button" id="sample" (click)="rest.set(!rest())">
      Alternar introdução
    </button>`,
})
class ExperimentIntroExample {
  readonly rest = signal(false);
  readonly compact = input(true);
}
export default {
  id: 'editorial-experimento',
  title: 'Editorial/Introdução de experimento',
  component: ExperimentIntroExample,
  decorators: [translated, isolatedNavigation],
  args: { compact: true },
} satisfies Meta<ExperimentIntroExample>;
export const Default: StoryObj<ExperimentIntroExample> = { name: 'Demonstração' };
