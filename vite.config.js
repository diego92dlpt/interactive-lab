import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import lab from './vite-plugin-lab.js'

export default defineConfig({
  plugins: [react(), lab()],
  server: {
    historyApiFallback: true,
  },
})