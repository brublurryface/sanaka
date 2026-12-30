import { Component, computed, signal } from '@angular/core';
import { StudyNumberField } from '../../src/app/pages/matrix/studies/shared/study-number-field';
import { compareQueues } from '../../src/app/pages/matrix/studies/entregas/delivery-queue';
import { Comparison } from '../comparison';

@Component({
  selector: 'app-delivery-example',
  imports: [Comparison, StudyNumberField],
  template: ` <app-comparison
    [steps]="steps"
    context="Entregas · Ordem de saída"
    question="Quem recebe primeiro?"
    instruction="As letras indicam a ordem de chegada. Retire um de cada vez. Depois mude a quantidade e repita a experiência."
    left="Fila · O primeiro a chegar sai primeiro"
    right="Pilha · O último a chegar sai primeiro"
  >
    <div controls class="matrix-study">
      <div class="study-field">
        <label for="amount">Pacotes de 2 a 6</label>
        <app-study-number-field
          inputId="amount"
          [value]="amount()"
          (valueChange)="change($event)"
        />
      </div>
      @if (!labels().length) {
        <p role="alert">Digite um número inteiro de 2 a 6.</p>
      } @else {
        <p>Chegada · {{ labels().join(' → ') }}</p>
      }
      <button
        class="study-button"
        type="button"
        (click)="removed.set(removed() + 1)"
        [disabled]="removed() >= labels().length"
      >
        Retirar um pacote
      </button>
      <button class="study-button" type="button" (click)="removed.set(0)">Recomeçar</button>
    </div>
    <div first>{{ describe(orders().fifo) }}</div>
    <div second>{{ describe(orders().lifo) }}</div>
    @if (removed() === labels().length && removed() > 0) {
      <strong>Os mesmos pacotes saíram em ordem inversa. A regra de retirada mudou.</strong>
    }
  </app-comparison>`,
})
export class DeliveryExample {
  readonly steps = [
    {
      action: 'Organizar três pacotes',
      note: 'A chegou primeiro. C ficou no topo da pilha.',
      run: () => this.change(3),
    },
    {
      action: 'Retirar o primeiro',
      note: 'Sai A da fila e C da pilha. B é o próximo nos dois casos.',
      run: () => {
        this.change(3);
        this.removed.set(1);
      },
    },
    {
      action: 'Concluir as entregas',
      note: 'Leia a ordem de saída de cada lado. Mude a quantidade para repetir com outros pacotes.',
      run: () => {
        this.change(3);
        this.removed.set(3);
      },
    },
  ];
  readonly amount = signal(3);
  readonly removed = signal(0);
  readonly labels = computed(() => {
    const n = this.amount();
    return Number.isInteger(n) && n >= 2 && n <= 6 ? 'ABCDEF'.slice(0, n).split('') : [];
  });
  readonly orders = computed(() => compareQueues(this.labels()));
  change(n: number) {
    this.amount.set(n);
    this.removed.set(0);
  }
  describe(order: readonly string[]) {
    return (
      'Saída: ' +
      (order.slice(0, this.removed()).join(' → ') || '—') +
      ' · Próximo: ' +
      (order[this.removed()] ?? '—')
    );
  }
}
