import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const contenuto = fileURLToPath(new URL('./contenuto/pubblica', import.meta.url))

// Il sito pronto finisce in docs, la cartella che GitHub Pages sa pubblicare.
export default defineConfig({
  base: './',
  plugins: [vue()],
  publicDir: contenuto + '/pubblici',
  resolve: { alias: { '@contenuto': contenuto } },
  build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 900 },
})
