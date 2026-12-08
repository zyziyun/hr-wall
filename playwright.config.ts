import { defineConfig, devices } from '@playwright/test';

// BASE_URL points the suite at a deployed site instead of a local preview build.
const remote = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: remote ?? 'http://localhost:4175',
    channel: 'chrome',
    acceptDownloads: true,
    viewport: { width: 1280, height: 800 },
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: remote ? undefined : {
    command: 'npx vite build && npx vite preview --port 4175 --strictPort',
    url: 'http://localhost:4175',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
