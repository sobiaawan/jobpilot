import { defineConfig } from '@playwright/test'

// The browser test starts its own JobPilot on these ports, so it never touches a running one
const SERVER_URL = 'http://localhost:5057'
const PAGES_URL = 'http://localhost:4173'

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000, // the test database can be asleep, and the internet can be slow
  expect: { timeout: 15_000 },
  reporter: 'list',
  use: {
    baseURL: PAGES_URL,
    channel: 'chrome', // the Chrome of this computer, so there is no browser to download
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      name: 'server',
      command: 'node tests/startForBrowser.js',
      cwd: '../server',
      env: { PORT: new URL(SERVER_URL).port },
      url: `${SERVER_URL}/api/health`,
    },
    {
      name: 'pages',
      command: `npm run build && npm run preview -- --strictPort --port ${new URL(PAGES_URL).port}`,
      env: { JOBPILOT_SERVER: SERVER_URL },
      url: PAGES_URL,
    },
  ],
})
