import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const todoProxy = {
  '/todos': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  },
} as const

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: todoProxy,
  },
  preview: {
    proxy: todoProxy,
  },
})
