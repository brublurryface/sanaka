import type { StorybookConfig } from '@storybook/angular-vite';

const config: StorybookConfig = {
  storySorts: [
    {
      order: [
        'Fundamentos',
        ['Identidade', 'Controles', 'Portabilidade'],
        'Controles',
        'Avisos',
        'Tipografia e estados',
        'Editorial',
        'Matrix',
        [
          'Experimentos guiados',
          'Páginas completas',
          ['Catálogo', 'Componentes', 'Portal REST', 'Óbolos', 'Entregas', 'Jogo', 'Padaria'],
        ],
      ],
    },
  ],
  stories: ['../storybook/**/*.mdx', '../storybook/**/*.stories.ts'],
  staticDirs: [
    { from: '../public/images/cookie.svg', to: '/images/cookie.svg' },
    { from: '../public/loadings', to: '/loadings' },
    { from: '../public/images/matrix', to: '/images/matrix' },
    { from: '../public/i18n', to: '/i18n' },
    { from: '../public/images/editorial', to: '/images/editorial' },
    { from: '../public/images/about', to: '/images/about' },
    { from: '../public/fonts/licenses', to: '/fonts/licenses' },
  ],
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
  framework: {
    name: '@storybook/angular-vite',
    options: {
      tsconfig: '.storybook/tsconfig.json',
      builder: { viteConfigPath: '.storybook/vite.config.mts' },
    },
  },
};

export default config;
