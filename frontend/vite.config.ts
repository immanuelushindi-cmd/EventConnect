import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Dev only: proxy /api calls to Django running locally
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true }
    }
  },
  define: {
    // Makes VITE_API_URL available as __API_URL__ at build time
    // Set VITE_API_URL in your Netlify environment variables to your
    // Railway/Render backend URL, e.g. https://myapp-backend.railway.app
    __API_URL__: JSON.stringify(process.env.VITE_API_URL ?? '')
  }
})
