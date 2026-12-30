import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { SearchField } from '../src/app/shared/search-field/search-field';
import { translated } from './catalog-providers';

@Component({
  selector: 'app-search-example',
  imports: [SearchField],
  template: `
    <label class="sanaka-editorial-label" for="catalog-search">Buscar nas publicações</label>
    <div sanakaSearch [field]="field" (cleared)="query.set('')">
      <input
        #field
        id="catalog-search"
        type="search"
        class="sanaka-search__input"
        placeholder="Busque por título ou conteúdo…"
        autocomplete="off"
        [value]="query()"
        (input)="query.set(field.value)"
      />
    </div>
  `,
  styles: ':host { display:grid; gap:0.65rem; max-width:42rem; }',
})
class SearchExample {
  readonly query = signal('Saṃvit');
}

export default {
  id: 'controles-busca',
  title: 'Controles/Busca',
  component: SearchExample,
  decorators: [translated],
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Digite para exibir a ação de limpeza. Ao limpar, o foco volta ao campo. A página decide quando consultar. Veja também Matrix → Páginas completas → Portal REST para a variante com botão de consulta.',
      },
    },
  },
} satisfies Meta<SearchExample>;
export const Default: StoryObj<SearchExample> = { name: 'Busca com limpeza' };
