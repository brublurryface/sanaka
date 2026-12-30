import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { translated } from './catalog-providers';
import { NumberExample } from './matrix/number-example';
import { DeliveryExample } from './matrix/delivery-example';
import { GameExample } from './matrix/game-example';
import { ReplyExample } from './matrix/reply-example';
import { RequestExample } from './matrix/request-example';

export default {
  id: 'matrix-pecas',
  title: 'Matrix/Experimentos guiados',
  decorators: [translated],
  parameters: { controls: { disable: true } },
} satisfies Meta;

function piece(template: string): StoryObj {
  return {
    decorators: [
      moduleMetadata({
        imports: [NumberExample, ReplyExample, DeliveryExample, GameExample, RequestExample],
      }),
    ],
    render: () => ({ template }),
  };
}
export const NumberField = {
  name: 'Óbolos e Padaria · Zero é válido?',
  ...piece('<app-number-example />'),
};
export const Delivery = { name: 'Entregas · Fila ou pilha?', ...piece('<app-delivery-example />') };
export const Game = { name: 'Jogo · Três ou cinco gestos?', ...piece('<app-game-example />') };
export const Reply = { name: 'Componentes · Rascunho e envio', ...piece('<app-reply-example />') };
export const Inspector = {
  name: 'Portal REST · Texto ou identificador?',
  ...piece('<app-request-example />'),
};
