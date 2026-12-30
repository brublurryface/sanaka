import { Component, computed, signal } from '@angular/core';
import { MatOption, MatSelect } from '@angular/material/select';
import { TranslocoPipe } from '@jsverse/transloco';
import { EXTENDED_MOVES, playGameSteps } from '../../src/app/pages/matrix/studies/jogo/kalika-game';
import { Comparison } from '../comparison';

@Component({
  selector: 'app-game-example',
  imports: [Comparison, MatSelect, MatOption, TranslocoPipe],
  template: ` <app-comparison
    [steps]="steps"
    #guide
    context="Jogo · Seletor"
    question="O que muda quando o jogo ganha dois gestos?"
    instruction="Mors joga Pedra. Escolha Papel para Kālikā. Depois selecione Spock e compare os dois conjuntos de regras."
    left="Clássico · Três gestos"
    right="Ampliado · Cinco gestos"
  >
    <div controls>
      <span class="sanaka-editorial-label" id="move-label">Gesto de Kālikā</span>
      <mat-select
        class="sanaka-select"
        panelClass="sanaka-select-panel"
        disableOptionCentering
        aria-labelledby="move-label"
        [(value)]="move"
        (selectionChange)="guide.manual()"
      >
        @for (option of moves; track option) {
          <mat-option [value]="option">{{
            'matrix.studies.jogo.moves.' + option | transloco
          }}</mat-option>
        }
      </mat-select>
    </div>
    <div first>{{ 'matrix.studies.jogo.results.' + classic() | transloco }}</div>
    <div second>{{ 'matrix.studies.jogo.results.' + extended() | transloco }}</div>
    <div>
      {{
        classic() === 'invalid'
          ? 'Só a versão ampliada reconhece Lagarto e Spock. A clássica rejeita a entrada antes de decidir a rodada.'
          : 'As duas versões aceitam esse gesto e chegam ao mesmo resultado.'
      }}
    </div>
  </app-comparison>`,
})
export class GameExample {
  readonly steps = [
    {
      action: 'Jogar Pedra',
      note: 'Os gestos iguais empatam nas duas versões.',
      run: () => this.move.set('rock'),
    },
    {
      action: 'Jogar Papel',
      note: 'Papel cobre Pedra nas duas versões.',
      run: () => this.move.set('paper'),
    },
    {
      action: 'Jogar Spock',
      note: 'A versão ampliada reconhece Spock e resolve a rodada. Experimente também Lagarto.',
      run: () => this.move.set('spock'),
    },
  ];
  readonly moves = EXTENDED_MOVES;
  readonly move = signal('rock');
  readonly classic = computed(
    () => playGameSteps(this.move(), 'rock', 'rulesClassic').at(-1)?.state.result,
  );
  readonly extended = computed(
    () => playGameSteps(this.move(), 'rock', 'rulesExtended').at(-1)?.state.result,
  );
}
