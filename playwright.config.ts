import { defineConfig, devices } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineBddConfig } from 'playwright-bdd'

const backendDir = process.env.BACKEND_DIR ?? '../backend'
const backendPort = 8180
const frontendPort = 5180
const databasePath = join(tmpdir(), 'revue-de-code-e2e.db')

export default defineConfig({
  testDir: defineBddConfig({
    features: 'e2e/features/*.feature',
    steps: 'e2e/steps/*.ts',
  }),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${frontendPort}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL },
    },
  ],
  webServer: [
    {
      command: `rm -f "${databasePath}" && mvn -q spring-boot:run -Dspring-boot.run.arguments=--server.port=${backendPort}`,
      cwd: backendDir,
      env: { DB_PATH: databasePath },
      url: `http://localhost:${backendPort}/metrics`,
      timeout: 180_000,
    },
    {
      command: `npm run dev -- --port ${frontendPort} --strictPort`,
      env: { API_PROXY_TARGET: `http://localhost:${backendPort}` },
      url: `http://localhost:${frontendPort}`,
    },
  ],
})
