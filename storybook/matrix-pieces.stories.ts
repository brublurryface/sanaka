import { Component, computed, inject, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatrixCodeCarousel } from '../src/app/pages/matrix/code-carousel/code-carousel';
import { MatrixFlowGuide } from '../src/app/pages/matrix/flow-guide/flow-guide';
import {
  MatrixMessageNode,
  type MatrixReply,
} from '../src/app/pages/matrix/message-node/message-node';
import { NasaImagesService } from '../src/app/pages/matrix/rest-api/data-access/nasa-images.service';
import { RestRequestInspector } from '../src/app/pages/matrix/rest-api/request-inspector/rest-request-inspector';
import { StudyNumberField } from '../src/app/pages/matrix/studies/shared/study-number-field';
import { translated } from './catalog-providers';

export default {
  id: 'matrix-pecas',
  title: 'Matrix/Peças interativas',
  decorators: [translated],
  parameters: { controls: { disable: true } },
} satisfies Meta;

@Component({
  selector: 'app-number-example',
  imports: [StudyNumberField],
  template: ` <section>
    <h2>Campo numérico</h2>
    <p>
      Digite um valor, use as setas ou apague o número. Observe o que o campo envia para Óbolos.
    </p>
    <div class="matrix-study">
      <div class="study-field">
        <label for="position">Posição</label>
        <app-study-number-field
          inputId="position"
          [value]="position()"
          (valueChange)="position.set($event)"
        />
      </div>
    </div>
    <output for="position">Valor recebido: {{ received() }}</output>
  </section>`,
})
class NumberExample {
  readonly position = signal(0);
  readonly received = computed(() =>
    Number.isNaN(this.position()) ? 'campo vazio' : this.position(),
  );
}

@Component({
  selector: 'app-reply-example',
  imports: [MatrixMessageNode, TranslocoPipe],
  template: ` <h2>Troca de mensagens</h2>
    <p>
      Escolha uma resposta no componente filho. Abaixo dele, veja o que o componente pai recebeu.
    </p>
    <app-matrix-message-node message="Olá, Matrix" (reply)="reply.set($event)" />
    <p role="status">
      Resposta para o pai:
      @if (reply(); as value) {
        {{
          'matrix.exhibit.return.responses.' + value.kind
            | transloco: { count: value.characterCount, message: value.originalMessage }
        }}
      } @else {
        aguardando sua escolha.
      }
    </p>`,
})
class ReplyExample {
  readonly reply = signal<MatrixReply | null>(null);
}

@Component({
  selector: 'app-guide-example',
  imports: [MatrixFlowGuide, MatrixCodeCarousel],
  template: ` <h2>Guia e código</h2>
    <p>
      Avance para destacar a próxima etapa e abrir o trecho de código correspondente. Use o botão do
      guia para recomeçar.
    </p>
    <button
      type="button"
      class="sanaka-outlined-button"
      (click)="step.set(step() + 1)"
      [disabled]="step() === 3"
    >
      Avançar etapa
    </button>
    <app-matrix-flow-guide [currentStep]="step()" (resetRequested)="step.set(1)" />
    <app-matrix-code-carousel [currentStep]="step()" />`,
})
class GuideExample {
  readonly step = signal(1);
}

@Component({
  selector: 'app-request-example',
  imports: [RestRequestInspector],
  styleUrl: './example-choice.css',
  styles: `
    button {
      margin: 0 0.75rem 1rem 0;
    }
  `,
  template: ` <h2>Inspeção de uma busca</h2>
    <p>
      Alterne o termo e compare os parâmetros e a URL. A resposta vazia é simulada, sem consultar a
      NASA.
    </p>
    @for (term of ['Mars', 'Moon']; track term) {
      <button
        type="button"
        class="sanaka-outlined-button"
        [attr.aria-pressed]="term === query()"
        (click)="query.set(term)"
      >
        {{ term }}
      </button>
    }
    <app-rest-request-inspector
      [request]="request()"
      [mappedResponse]="response()"
      [status]="200"
      [total]="0"
    />`,
})
class RequestExample {
  private readonly nasa = inject(NasaImagesService);
  readonly query = signal('Mars');
  readonly request = computed(() => this.nasa.describeRequest(this.query()));
  readonly response = computed(() =>
    JSON.stringify({ query: this.query(), image: null, status: 200, total: 0 }, null, 2),
  );
}

function piece(name: string, template: string): StoryObj {
  return {
    name,
    decorators: [
      moduleMetadata({ imports: [NumberExample, ReplyExample, GuideExample, RequestExample] }),
    ],
    render: () => ({ template }),
  };
}

export const NumberField = piece('Campo numérico', '<app-number-example />');
export const Reply = piece('Troca de mensagens', '<app-reply-example />');
export const Guide = piece('Guia e código', '<app-guide-example />');
export const Inspector = piece('Inspetor REST', '<app-request-example />');
