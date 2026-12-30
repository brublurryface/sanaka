import { Component, signal, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { SearchField } from '../src/app/shared/search-field/search-field';
import { translated } from './catalog-providers';

let nextExampleId = 0;
@Component({
  selector: 'app-search-example',
  imports: [SearchField],
  template: `
    <label class="sanaka-editorial-label" [attr.for]="fieldId">Buscar nas publicações</label>
    <form (submit)="$event.preventDefault(); submitted.set(query())">
      <div
        sanakaSearch
        [class.sanaka-search--joined]="joined()"
        [field]="field"
        (cleared)="query.set('')"
      >
        <input
          #field
          [id]="fieldId"
          type="search"
          class="sanaka-search__input"
          placeholder="Busque por título ou conteúdo…"
          autocomplete="off"
          [value]="query()"
          (input)="query.set(field.value)"
        />
      </div>
      @if (joined()) {
        <button class="sanaka-outlined-button" type="submit">Buscar</button>
      }
    </form>
    <output [attr.for]="fieldId">{{
      joined() ? 'Consulta enviada · ' + (submitted() || 'Nenhuma') : 'Texto digitado · ' + query()
    }}</output>
  `,
  styles:
    ':host { display:grid; gap:0.65rem; max-width:42rem; }form{display:flex}div[sanakaSearch]{flex:1;min-width:0}output{overflow-wrap:anywhere}',
})
class SearchExample {
  readonly fieldId = `catalog-search-${nextExampleId++}`;
  readonly submitted = signal('');
  readonly joined = input(false);
  readonly query = signal('Saṃvit');
}

export default {
  id: 'controles-busca',
  title: 'Controles/Busca',
  component: SearchExample,
  args: { joined: false },
  decorators: [translated],
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Digite para exibir a ação de limpeza. Ao limpar, o foco volta ao campo. A página decide quando consultar. Na variante com botão, pressione Enter para simular a consulta local.',
      },
    },
  },
} satisfies Meta<SearchExample>;
export const Default: StoryObj<SearchExample> = { name: 'Busca com limpeza' };
export const Joined: StoryObj<SearchExample> = {
  name: 'Com botão de consulta',
  args: { joined: true },
};
