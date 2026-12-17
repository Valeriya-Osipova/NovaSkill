import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  test: { setupFiles: ['./tests/setup.ts'] },
  server: { host: '127.0.0.1' },
  build: {
    rollupOptions: {
      output: { manualChunks: { charts: ['recharts'] } },
    },
  },
  plugins: [react(), tailwind()],
})
