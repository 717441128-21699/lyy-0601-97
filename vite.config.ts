import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import tsconfigPaths from "vite-tsconfig-paths"
import manifest from './src/manifest.json' assert { type: 'json' }

export default defineConfig({
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    sourcemap: 'hidden',
    outDir: 'dist',
    emptyOutDir: true,
  },
  plugins: [
    react({
      babel: {
        plugins: [
          'react-dev-locator',
        ],
      },
    }),
    crx({ manifest }),
    tsconfigPaths()
  ],
})
