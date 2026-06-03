import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'

dotenv.config()

const backendPort = process.env.BACKEND_PORT || '5000'
const viteApiUrl = process.env.VITE_API_URL
const proxyTarget = (() => {
  if (typeof viteApiUrl === 'string' && viteApiUrl.trim().length > 0) {
    try {
      const parsed = new URL(viteApiUrl)
      return `${parsed.protocol}//${parsed.host}`
    } catch {
      // ignore invalid URL
    }
  }
  return `http://localhost:${backendPort}`
})()

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  build: {
    sourcemap: false,
  },
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
  // Allow ngrok and other remote hostnames to access the dev server when
  // exposing via a tunneling service. Add additional hosts here as needed.
  server: {
    port: 5175,
    host: true,
    allowedHosts: [
      'unparticipative-knowable-sheena.ngrok-free.dev'
    ],
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
      },
    },
  },
})
