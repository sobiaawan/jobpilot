import { env } from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Send any request starting with /api to the Express server. The browser test has its own
      // server, see playwright.config.js.
      '/api': env.JOBPILOT_SERVER ?? 'http://localhost:5000',
    },
  },
})
