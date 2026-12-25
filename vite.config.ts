import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const ENV_DIR = 'env'

// Same-origin in local/dev: /api -> bff_gateway, so the HttpOnly refresh cookie works without CORS.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ENV_DIR, '')
  return {
    envDir: ENV_DIR,
    plugins: [react()],
    server: {
      port: Number(env.VITE_PORT) || 5173,
      proxy: {
        '/api': { target: env.VITE_API_TARGET || 'http://localhost:8080', changeOrigin: true },
      },
    },
  }
})
