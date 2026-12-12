import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/devprep-hub/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons-vendor'
          }
          if (id.includes('node_modules/sql.js')) {
            return 'sql-vendor'
          }
          if (id.includes('/src/data/topics/sql/')) {
            return 'data-sql'
          }
          if (id.includes('/src/data/topics/javascript/')) {
            return 'data-javascript'
          }
          if (id.includes('/src/data/topics/react/')) {
            return 'data-react'
          }
          if (id.includes('/src/data/topics/')) {
            return 'data-other'
          }
        },
      },
    },
  },
})
