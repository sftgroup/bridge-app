import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/bitbyte-v4/bridge-app/app/',
  build: {
    outDir: 'dist',
  },
})
