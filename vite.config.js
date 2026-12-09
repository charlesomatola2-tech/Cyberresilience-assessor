import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    // Only the project's own tests; skips backups, node_modules and old copies
    include: ['src/**/*.test.{js,jsx}', 'supabase/**/*.test.js'],
    // Placeholder Supabase settings so tests run without a .env file; no network calls are made
    env: {
      VITE_SUPABASE_URL: 'http://localhost:54321',
      VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    },
  },
})
