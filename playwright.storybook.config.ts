import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:6007';

export default defineConfig({
  testDir: './storybook',
  forbidOnly: !!process.env['CI'],
  outputDir: 'test-results/storybook',
  use: {
    baseURL,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'vite preview --host 127.0.0.1 --port 6007 --strictPort --outDir dist/design-system',
    url: `${baseURL}/index.json`,
    reuseExistingServer: false,
  },
});
