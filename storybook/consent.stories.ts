import { signal } from '@angular/core';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import {
  SiteAnalytics,
  type AnalyticsPreference,
} from '../src/app/core/analytics/site-analytics.service';
import { AnalyticsConsent } from '../src/app/shared/analytics-consent/analytics-consent';
import { translated } from './catalog-providers';

// Cada montagem tem sua própria escolha, sem cookies, armazenamento ou telemetria.
function previewAnalytics() {
  const preference = signal<AnalyticsPreference | null>(null);
  return {
    available: () => true,
    preference,
    initialize: () => undefined,
    choose: (value: AnalyticsPreference) => preference.set(value),
  };
}
export default {
  id: 'avisos-cookies',
  title: 'Avisos/Preferências de cookies',
  component: AnalyticsConsent,
  decorators: [
    translated,
    applicationConfig({ providers: [{ provide: SiteAnalytics, useFactory: previewAnalytics }] }),
  ],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<AnalyticsConsent>;
export const Default: StoryObj<AnalyticsConsent> = { name: 'Escolha e revisão' };
