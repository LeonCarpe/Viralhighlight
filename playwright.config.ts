import { defineConfig, devices } from '@playwright/test'
import { BROWSER_UA } from './e2e/support/ua'

const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:3000'

// proxy.ts answers 403 to "headless" user agents and 429s referrer-less page requests
// after 10/min per IP, so every context sends a real UA and a same-origin Referer.
export default defineConfig({
    testDir: './e2e/specs',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 2 : undefined,
    timeout: 90_000,
    expect: { timeout: 30_000 },
    reporter: process.env.CI
        ? [['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
        : [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: BASE_URL,
        userAgent: BROWSER_UA,
        extraHTTPHeaders: { Referer: `${BASE_URL}/` },
        navigationTimeout: 60_000,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], userAgent: BROWSER_UA } },
        { name: 'mobile', use: { ...devices['Pixel 5'], userAgent: BROWSER_UA } },
    ],
    webServer: process.env.E2E_BASE_URL
        ? undefined
        : {
              command: process.env.E2E_SERVER_CMD ?? 'npm run dev',
              url: BASE_URL,
              reuseExistingServer: !process.env.CI,
              timeout: 180_000,
          },
})
