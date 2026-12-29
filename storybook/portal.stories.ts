import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { of } from 'rxjs';
import { NasaImagesService } from '../src/app/pages/matrix/rest-api/data-access/nasa-images.service';
import { RestApiPortal } from '../src/app/pages/matrix/rest-api/rest-api-portal';
import { translated, isolatedNavigation } from './catalog-providers';

class CatalogImages extends NasaImagesService {
  override searchImages(query: string) {
    return of({ query, image: null, status: 200, total: 0 });
  }
}

export default {
  id: 'matrix-portal',
  title: 'Matrix/Portal REST',
  component: RestApiPortal,
  decorators: [
    translated,
    isolatedNavigation,
    applicationConfig({
      providers: [{ provide: NasaImagesService, useClass: CatalogImages }],
    }),
  ],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<RestApiPortal>;
export const Default: StoryObj<RestApiPortal> = {
  name: 'Busca com botão e resposta vazia simulada',
};
