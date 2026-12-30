import { provideLocationMocks } from '@angular/common/testing';
import { addons } from 'storybook/preview-api';
import { SELECT_STORY } from 'storybook/internal/core-events';
import { matrixStories } from './matrix-stories';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { inject, provideAppInitializer } from '@angular/core';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { applicationConfig } from '@storybook/angular-vite';
import { firstValueFrom } from 'rxjs';
import { translocoConfig } from '../src/app/core/i18n/transloco.config';

export const translated = applicationConfig({
  providers: [
    provideHttpClient(),
    provideTransloco(translocoConfig),
    // O seletor precisa do texto das opções já na primeira renderização sem SSR.
    provideAppInitializer(() => {
      const i18n = inject(TranslocoService);
      return firstValueFrom(i18n.load(i18n.getActiveLang())).then(() => undefined);
    }),
  ],
});

// O Angular calcula os href reais sem gravar a rota do site no histórico do iframe.
const storiesByRoute = new Map([...matrixStories].map(([id, item]) => [item.route, id]));
storiesByRoute.set('/matrix', 'matrix-catalogo--default');

export const isolatedNavigation = applicationConfig({
  providers: [
    provideRouter(
      [
        {
          path: '**',
          children: [],
          canActivate: [
            (_, state) => {
              const [path, fragment] = state.url.split('#');
              if (fragment) document.getElementById(fragment)?.scrollIntoView();
              else {
                const storyId = storiesByRoute.get(path);
                if (storyId) addons.getChannel().emit(SELECT_STORY, { storyId });
              }
              return false;
            },
          ],
        },
      ],
      withDisabledInitialNavigation(),
    ),
    provideLocationMocks(),
  ],
});
