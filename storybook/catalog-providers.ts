import { provideLocationMocks } from '@angular/common/testing';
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
export const isolatedNavigation = applicationConfig({
  providers: [
    provideRouter(
      [
        {
          path: '**',
          children: [],
          canActivate: [
            (_, state) => {
              const fragment = state.url.split('#')[1];
              const target = document.getElementById(fragment || 'catalog-destination');
              if (target) {
                if (!fragment) target.textContent = 'Destino simulado · ' + state.url;
                target.focus();
                target.scrollIntoView();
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
