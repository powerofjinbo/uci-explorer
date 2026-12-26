import { defineConfig } from '@playwright/test'

const port = 5293
const baseURL = 'http://127.0.0.1:' + port

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 185000,
  expect: { timeout: 17000 },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    baseURL,
    viewport: { width: 1060, height: 700 },
    actionTimeout: 22000,
    screenshot: 'only-on-failure',
    launchOptions: {
      args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--disable-gpu-watchdog'],
    },
  },
  webServer: { command: 'npm run dev -- --port ' + port + ' --strictPort', url: baseURL, timeout: 40000 },
})
