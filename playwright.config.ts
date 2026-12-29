import { defineConfig, devices } from '@playwright/test';

import { analyticsFixtureId, analyticsFixtureOrigin } from './e2e/fixtures/analytics';

const baseURL = 'http://127.0.0.1:4300';

function localServer(origin: string, analytics: boolean) {
  return {
    command: 'node dist/sanaka/server/server.mjs',
    url: `${origin}/api/health`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      PORT: new URL(origin).port,
      NG_ALLOWED_HOSTS: '127.0.0.1,localhost',
      TRUST_PROXY_HOPS: '0',
      SITE_NOINDEX: String(!analytics),
      SANAKA_GA4_MEASUREMENT_ID: analytics ? analyticsFixtureId : '',
    },
  };
}

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env['CI'],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  maxFailures: process.env['CI'] ? 5 : 0,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  outputDir: 'test-results',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'pt-BR',
    serviceWorkers: 'block',
    storageState: {
      cookies: [],
      origins: [
        {
          origin: baseURL,
          // Page flows start with a choice made. The consent suite exercises a fresh visit.
          localStorage: [{ name: 'sanaka.analytics.v1.local-preview', value: 'denied' }],
        },
      ],
    },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile-chromium',
      testIgnore: '**/server-shutdown.spec.ts',
      use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' },
    },
    {
      name: 'mobile-webkit',
      testMatch: [
        '**/puzzle-mask.spec.ts',
        '**/home-loading.spec.ts',
        '**/fonts.spec.ts',
        '**/editorial-hero.spec.ts',
        '**/secondary-typography.spec.ts',
        '**/obolos-controls.spec.ts',
        '**/reading-progress.spec.ts',
        '**/posts-keyboard-focus.spec.ts',
        '**/contact.spec.ts',
        '**/newsletter-fields.spec.ts',
        '**/matrix-select.spec.ts',
      ],
      use: { ...devices['iPhone 13'] },
    },
  ],
  // Cada cenário recebe a configuração e a CSP do mesmo processo.
  webServer: [localServer(baseURL, false), localServer(analyticsFixtureOrigin, true)],
});
