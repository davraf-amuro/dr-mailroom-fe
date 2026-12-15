import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// Porta fissa: il CORS del backend ammette solo Mailroom:Frontend:BaseUrl (http://localhost:5173)
const devServerPort = 5173

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: devServerPort,
    strictPort: true,
  },
  build: {
    rolldownOptions: {
      output: {
        // ECharts e il suo motore di rendering (ZRender) in due chunk distinti, scaricati solo dal grafico delle statistiche.
        codeSplitting: {
          groups: [
            { name: 'vendor-zrender', test: /node_modules[\\/]zrender/, priority: 20 },
            { name: 'vendor-echarts', test: /node_modules[\\/]echarts/, priority: 10 },
          ],
        },
      },
    },
  },
})
