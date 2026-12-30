import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { applicationConfig } from '@storybook/angular-vite';
import { translocoConfig } from '../src/app/core/i18n/transloco.config';

export const translated = applicationConfig({
  providers: [provideHttpClient(), provideTransloco(translocoConfig)],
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
