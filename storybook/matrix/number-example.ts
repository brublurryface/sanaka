import { Component, computed, signal } from '@angular/core';
import { StudyNumberField } from '../../src/app/pages/matrix/studies/shared/study-number-field';
import { readObolo } from '../../src/app/pages/matrix/studies/obolos/obolo-inventory';
import {
  bakeryState,
  createBakeryOrder,
} from '../../src/app/pages/matrix/studies/padaria/bakery-api';
import { Comparison } from '../comparison';

@Component({
  selector: 'app-number-example',
  imports: [StudyNumberField, Comparison],
  template: ` <app-comparison
    [steps]="steps"
    context="Óbolos e Padaria · Campo numérico"
    question="Zero é um valor válido?"
    instruction="Comece em zero. Suba para 1 com a seta e compare as respostas. Depois tente 3 e 9. Cada alteração simula um pedido novo."
    left="Óbolos · Posição na lista"
    right="Padaria · Quantidade de pães"
  >
    <div controls class="matrix-study">
      <div class="study-field">
        <label for="position">Número usado nos dois exemplos</label>
        <app-study-number-field
          inputId="position"
          [value]="position()"
          (valueChange)="position.set($event)"
        />
      </div>
      <output for="position">Valor recebido: {{ empty() ? 'campo vazio' : position() }}</output>
    </div>
    <div first>
      @for (coin of coins; track $index) {
        <span [class.sanaka-title-accent]="position() === $index">{{ $index }} · {{ coin }} </span>
      }
      <p>
        {{
          empty()
            ? 'Digite uma posição.'
            : coin()
              ? 'Moeda encontrada: ' + coin()
              : 'Não existe essa posição.'
        }}
      </p>
    </div>
    <div second>
      Estoque inicial de {{ bread.stock }} pães a {{ bread.priceCredits }} créditos cada.
      <p>
        @if (empty()) {
          Digite uma quantidade.
        } @else if (order().orders[0]; as item) {
          Pedido aceito · {{ item.totalCredits }} créditos.
        } @else if (order().response?.status === 409) {
          Estoque insuficiente.
        } @else {
          Quantidade inválida. Use um inteiro de 1 a 20.
        }
      </p>
    </div>
    <div>
      O campo envia um número. A lista começa em zero e a padaria exige ao menos uma unidade.
    </div>
  </app-comparison>`,
})
export class NumberExample {
  readonly steps = [
    {
      action: 'Testar zero',
      note: 'A primeira moeda está na posição zero. Um pedido de zero pães é inválido.',
      run: () => this.position.set(0),
    },
    {
      action: 'Testar uma unidade',
      note: 'O número 1 aponta para a segunda moeda e compra um pão.',
      run: () => this.position.set(1),
    },
    {
      action: 'Testar três unidades',
      note: 'A lista termina na posição 2. Ainda há pães suficientes para o pedido.',
      run: () => this.position.set(3),
    },
    {
      action: 'Ultrapassar o estoque',
      note: 'A posição 9 não existe e o pedido excede o estoque inicial.',
      run: () => this.position.set(9),
    },
  ];
  readonly position = signal(0);
  readonly empty = computed(() => Number.isNaN(this.position()));
  readonly coins = ['Saṃvit', 'Mors', 'Ākāśa'];
  readonly coin = computed(() => readObolo(this.coins, this.position()));
  private readonly bakery = bakeryState();
  readonly bread = this.bakery.products[0];
  readonly order = computed(() =>
    createBakeryOrder(this.bakery, {
      productId: this.bread.id,
      quantity: this.position(),
      delivery: false,
    }),
  );
}
