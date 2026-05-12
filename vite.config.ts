import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 개발 시 브라우저는 5173만 바라보고, /api → 백엔드 5001로 프록시 (CORS·연결 이슈 줄이기)
    proxy: {
      '/api': {
        // localhost IPv4/IPv6 혼선 줄이기 + Atlas 대기 시 프록시 타임아웃 완화
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
        timeout: 120_000,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
