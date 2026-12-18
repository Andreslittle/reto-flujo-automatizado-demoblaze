import os from 'node:os';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Demoblaze a veces se pone lento (he visto páginas de hasta 40 s), por eso los tiempos son altos
  timeout: 150_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // En local sin reintentos para ver los fallos reales. En CI uno, por si el sitio se cae un momento
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        environmentInfo: {
          Sitio: 'https://www.demoblaze.com',
          Navegador: 'Chromium',
          Sistema: `${os.platform()} ${os.release()}`,
          Node: process.version,
        },
      },
    ],
  ],
  use: {
    baseURL: 'https://www.demoblaze.com',
    headless: true,
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
    // Evidencia solo cuando algo falla (también queda adjunta en Allure)
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
