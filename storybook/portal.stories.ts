import { HttpErrorResponse } from '@angular/common/http';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { NEVER, of, throwError } from 'rxjs';
import { NasaImagesService } from '../src/app/pages/matrix/rest-api/data-access/nasa-images.service';
import { RestApiPortal } from '../src/app/pages/matrix/rest-api/rest-api-portal';
import { matrixPage } from './matrix-page';

type ResponseMode = 'empty' | 'loading' | 'success' | 'recovery';

class CatalogImages extends NasaImagesService {
  private failed = false;
  constructor(private readonly mode: ResponseMode) {
    super();
  }

  override searchImages(query: string) {
    if (this.mode === 'loading') return NEVER;
    if (this.mode === 'empty') return of({ query, image: null, status: 200, total: 0 });
    if (this.mode === 'recovery' && !this.failed) {
      this.failed = true;
      return throwError(() => new HttpErrorResponse({ status: 503 }));
    }
    const artwork = '/images/editorial/constellation.webp';
    return of({
      query,
      status: 200,
      total: 1,
      image: {
        id: 'catalog-demo',
        title: 'Constelação de Sanaka',
        credit: 'Sanaka · imagem de demonstração',
        center: null,
        date: null,
        imageUrl: artwork,
        sourceUrl: artwork,
        imageAlt: 'Personagens de Sanaka flutuam entre estrelas e fios luminosos.',
      },
    });
  }
}

export default {
  ...matrixPage,
  id: 'matrix-portal',
  title: 'Matrix/Páginas completas/Portal REST',
  component: RestApiPortal,
} satisfies Meta<RestApiPortal>;

function scenario(mode: ResponseMode): StoryObj<RestApiPortal> {
  return {
    decorators: [
      applicationConfig({
        providers: [{ provide: NasaImagesService, useFactory: () => new CatalogImages(mode) }],
      }),
    ],
    // Aciona o fluxo do próprio portal sem gravar diretamente nos sinais da página.
    play: async ({ canvasElement }) => {
      if (mode !== 'empty')
        canvasElement.querySelector<HTMLButtonElement>('.portal-controls__submit')?.click();
    },
  };
}

export const Default = { name: 'Busca com resposta vazia simulada', ...scenario('empty') };
export const Loading = { name: 'Carregamento contínuo', ...scenario('loading') };
export const Success = { name: 'Resultado com arte local', ...scenario('success') };
export const Recovery = { name: 'Falha e nova tentativa', ...scenario('recovery') };
