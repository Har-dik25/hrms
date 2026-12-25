import { defineConfig } from '@playwright/test'
import process from 'node:process'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:5197',
    channel: process.platform === 'win32' ? 'chrome' : undefined,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5197 --strictPort',
    url: 'http://127.0.0.1:5197',
    env: { VITE_SUPABASE_URL: 'https://testing.supabase.co', VITE_SUPABASE_KEY: 'test-key' },
  },
})
