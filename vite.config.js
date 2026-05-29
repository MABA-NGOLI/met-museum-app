import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/met': {
        target: 'https://collectionapi.metmuseum.org',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/met/, '/public/collection/v1'),
      },
    },
  },
})
