import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  devtools: { apply: 'serve' },
  plugins: [react(), tailwindcss()],
  server: {
    // Forward /api and image files to the Laravel backend (php artisan serve)
    proxy: {
      '/api': 'http://localhost:8000',
      '/products/images': 'http://localhost:8000',
    },
  },
})
