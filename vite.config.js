import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vite automatically serves public/ as static files at root — so
  // /uploads/video_xxx.mp4 maps to public/uploads/video_xxx.mp4 natively.
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1/pharmacy_web/api',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
      // NOTE: /uploads is NOT proxied — Vite serves public/uploads/ directly
    }
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) {
              return 'three-bundle';
            }
            if (id.includes('gsap') || id.includes('framer-motion')) {
              return 'animation-bundle';
            }
            return 'vendor';
          }
        }
      }
    }
  }
})

