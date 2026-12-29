import type { Preview } from '@storybook/angular-vite';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    options: {
      storySort: {
        order: [
          'Fundamentos',
          ['Identidade', 'Controles', 'Portabilidade'],
          'Controles',
          'Avisos',
          'Tipografia e estados',
          'Editorial',
          'Matrix',
          ['Catálogo', 'Componentes', 'Portal REST', 'Óbolos', 'Entregas', 'Jogo', 'Padaria'],
        ],
      },
    },
  },
};

export default preview;
