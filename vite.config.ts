import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://foodin.debugin.com',
        changeOrigin: true,
        rewrite: (path) => {
          const newPath = path.replace(/^\/api/, '')
          console.log(`[Vite Proxy] ${path} → https://foodin.debugin.com${newPath}`)
          return newPath
        },
        secure: false,
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/fcm': {
        target: 'https://data.horeca-in.com',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] FCM Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] FCM Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] FCM Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/dashboard/ads': {
        target: 'https://data.horeca-in.com/dashboard/ads',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/dashboard\/ads/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Ads Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Ads Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Ads Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/dashboard/users': {
        target: 'https://data.horeca-in.com/dashboard/users',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/dashboard\/users/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Dashboard Users Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Dashboard Users Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Dashboard Users Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/dashboard/jobs': {
        target: 'https://data.horeca-in.com/dashboard/jobs',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/dashboard\/jobs/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Dashboard Jobs Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Dashboard Jobs Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Dashboard Jobs Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/dashboard/statistics': {
        target: 'https://data.horeca-in.com/dashboard/statistics',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/dashboard\/statistics/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Statistics Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Statistics Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Statistics Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/dashboard/services': {
        target: 'https://data.horeca-in.com/dashboard/services',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/dashboard\/services/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Dashboard Services Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Dashboard Services Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Dashboard Services Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/services': {
        target: 'https://data.horeca-in.com/services',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/services/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Services Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Services Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Services Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      },
      '/assets': {
        target: 'https://data.horeca-in.com/assets',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/assets/, ''),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.error('[Vite Proxy] Assets Error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Vite Proxy] Assets Request: ${req.method} ${req.url}`)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log(`[Vite Proxy] Assets Response: ${proxyRes.statusCode} from ${req.url}`)
          })
        }
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined
          }
          if (id.includes('node_modules/vue')) {
            return 'vendor-vue'
          }
          if (id.includes('node_modules/vue-router')) {
            return 'vendor-vue-router'
          }
          if (id.includes('node_modules/apexcharts')) {
            return 'vendor-apexcharts'
          }
          if (id.includes('node_modules/@fullcalendar')) {
            return 'vendor-fullcalendar'
          }
          if (id.includes('node_modules/swiper')) {
            return 'vendor-swiper'
          }
          if (id.includes('node_modules/flatpickr')) {
            return 'vendor-flatpickr'
          }
          if (id.includes('node_modules/lucide-vue-next')) {
            return 'vendor-lucide'
          }
          return 'vendor'
        }
      }
    }
  }
})
