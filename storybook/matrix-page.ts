import { isolatedNavigation, translated } from './catalog-providers';

// O catálogo monta as páginas reais sem sair do iframe ao ativar os links de rota.
export const matrixPage = {
  decorators: [translated, isolatedNavigation],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
};
