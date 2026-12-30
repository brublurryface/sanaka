import { Component, inject, viewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatrixCodeCarousel } from '../../src/app/pages/matrix/code-carousel/code-carousel';
import { MatrixFlowGuide } from '../../src/app/pages/matrix/flow-guide/flow-guide';
import { MatrixMessageNode } from '../../src/app/pages/matrix/message-node/message-node';
import { Matrix } from '../../src/app/pages/matrix/matrix';
import { Comparison } from '../comparison';

@Component({
  selector: 'app-reply-example',
  imports: [Comparison, MatrixMessageNode, TranslocoPipe, MatrixFlowGuide, MatrixCodeCarousel],
  // Reutiliza o estado e os eventos do pai sem montar a página nem duplicar o fluxo.
  providers: [Matrix],
  template: ` <app-comparison
    [steps]="steps"
    context="Componentes · Entrada e resposta"
    question="O filho vê o rascunho enquanto você digita?"
    instruction="Envie uma mensagem. Edite o rascunho sem enviar e compare os textos. Escolha uma resposta no componente filho e depois envie a nova versão."
    left="Pai · Rascunho"
    right="Filho · Última mensagem recebida"
  >
    <form controls class="matrix-study" (submit)="$event.preventDefault(); flow.sendMessage()">
      <div class="study-field">
        <label for="draft">Mensagem</label>
        <input
          id="draft"
          type="text"
          [value]="flow.draftMessage()"
          (input)="flow.updateDraft($event)"
        />
      </div>
      <button type="submit" class="study-button" [disabled]="!flow.canSend()">
        Enviar mensagem
      </button>
      <button type="button" class="study-button" (click)="flow.resetExperiment()">Limpar</button>
    </form>
    <div first>{{ flow.draftMessage() || 'Em branco' }}</div>
    <div second>{{ flow.deliveredMessage() || 'Aguardando envio' }}</div>
    <p role="status">
      Resposta para o pai:
      @if (flow.childReply(); as value) {
        {{
          'matrix.exhibit.return.responses.' + value.kind
            | transloco: { count: value.characterCount, message: value.originalMessage }
        }}
      } @else {
        aguardando resposta.
      }
    </p>
    <app-matrix-message-node
      [message]="flow.deliveredMessage()"
      (reply)="flow.receiveReply($event)"
    />

    <app-matrix-flow-guide
      [currentStep]="flow.currentStep()"
      (resetRequested)="flow.resetExperiment()"
    />
    <app-matrix-code-carousel [currentStep]="flow.currentStep()" />
  </app-comparison>`,
})
export class ReplyExample {
  private readonly child = viewChild.required(MatrixMessageNode);
  readonly steps = [
    {
      action: 'Enviar uma mensagem',
      note: 'O filho recebeu o texto que estava no rascunho.',
      run: () => {
        this.flow.draftMessage.set('Olá, Matrix');
        this.flow.sendMessage();
      },
    },
    {
      action: 'Editar sem enviar',
      note: 'O pai mudou o rascunho. O filho ainda tem a mensagem anterior.',
      run: () => this.flow.draftMessage.set('Olá, Sanaka!'),
    },
    {
      action: 'Responder com um eco',
      note: 'O filho devolve a mensagem recebida. Compare a resposta com o rascunho.',
      run: () => this.child().selectReply('echo'),
    },
  ];
  readonly flow = inject(Matrix);
  constructor() {
    this.flow.draftMessage.set('Olá, Matrix');
  }
}
