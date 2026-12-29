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

// Os links mantêm o endereço real, mas a navegação pertence aos testes da aplicação.
export const isolatedNavigation = applicationConfig({
  providers: [
    provideRouter(
      [{ path: '**', children: [], canActivate: [() => false] }],
      withDisabledInitialNavigation(),
    ),
  ],
});
