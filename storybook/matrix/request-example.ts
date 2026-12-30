import { Component, computed, inject, signal } from '@angular/core';
import { NasaImagesService } from '../../src/app/pages/matrix/rest-api/data-access/nasa-images.service';
import { RestRequestInspector } from '../../src/app/pages/matrix/rest-api/request-inspector/rest-request-inspector';
import {
  normalizeNasaQuery,
  NASA_QUERY_MAX_LENGTH,
} from '../../src/app/pages/matrix/rest-api/nasa-query';
import { SearchField } from '../../src/app/shared/search-field/search-field';
import { Comparison } from '../comparison';

@Component({
  selector: 'app-request-example',
  imports: [Comparison, RestRequestInspector, SearchField],
  template: ` <app-comparison
    [steps]="steps"
    context="Portal REST · Busca"
    question="O que a busca envia para a API?"
    instruction="Pesquise um termo com espaços. Compare a busca por texto com a busca por identificador. Escolha qual delas abrir no inspetor. A resposta é simulada."
    left="Pesquisa por texto"
    right="Pesquisa por identificador"
  >
    <div controls>
      <label class="sanaka-editorial-label" for="subject">Termo de busca</label>
      <div sanakaSearch [field]="field" (cleared)="query.set('')">
        <input
          #field
          type="search"
          class="sanaka-search__input"
          id="subject"
          [maxLength]="limit"
          [value]="query()"
          (input)="query.set(field.value)"
        />
      </div>
    </div>
    <div first>
      q = {{ normalized() || '—' }}
      <p>Procura o assunto informado.</p>
      <button
        class="sanaka-outlined-button"
        type="button"
        [attr.aria-pressed]="!byId()"
        (click)="byId.set(false)"
      >
        Inspecionar texto
      </button>
    </div>
    <div second>
      nasa_id = {{ query().trim() || '—' }}
      <p>Procura um registro específico.</p>
      <button
        class="sanaka-outlined-button"
        type="button"
        [attr.aria-pressed]="byId()"
        (click)="byId.set(true)"
      >
        Inspecionar identificador
      </button>
    </div>
    @if (normalized()) {
      <app-rest-request-inspector
        [request]="request()"
        [mappedResponse]="response()"
        [status]="200"
        [total]="0"
      />
    } @else {
      <p role="status">Digite um termo para montar a consulta.</p>
    }
  </app-comparison>`,
  styleUrl: '../example-choice.css',
})
export class RequestExample {
  readonly steps = [
    {
      action: 'Buscar por texto',
      note: 'Confira o parâmetro q na URL do inspetor.',
      run: () => {
        this.query.set('Full Moon');
        this.byId.set(false);
      },
    },
    {
      action: 'Digitar um código',
      note: 'O código ainda é tratado como assunto. Observe que o parâmetro continua sendo q.',
      run: () => {
        this.query.set('AS11-40-5903');
        this.byId.set(false);
      },
    },
    {
      action: 'Buscar pelo código',
      note: 'O mesmo código agora viaja em nasa_id. A API receberia um identificador específico.',
      run: () => {
        this.query.set('AS11-40-5903');
        this.byId.set(true);
      },
    },
  ];
  private readonly nasa = inject(NasaImagesService);
  readonly limit = NASA_QUERY_MAX_LENGTH;
  readonly query = signal('Full Moon');
  readonly normalized = computed(() => normalizeNasaQuery(this.query()));
  readonly byId = signal(false);
  readonly request = computed(() =>
    this.nasa.describeRequest(this.query(), this.byId() ? this.query() : undefined),
  );
  readonly response = computed(() =>
    JSON.stringify({ query: this.normalized(), image: null, status: 200, total: 0 }, null, 2),
  );
}
