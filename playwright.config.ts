import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const baseURL = 'http://127.0.0.1:4173/NovaSkill/'
const localChrome = process.platform === 'win32' && process.env.ProgramFiles &&
  existsSync(join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'))
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.pw.ts',
  use: {
    baseURL,
    channel: localChrome ? 'chrome' : undefined,
  },
  webServer: [{
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /NovaSkill/',
    url: baseURL,
  }, {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
    url: 'http://127.0.0.1:4174/',
  }],
})
