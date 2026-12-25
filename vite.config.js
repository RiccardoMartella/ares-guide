import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

const contenuto = fileURLToPath(new URL('./contenuto/pubblica', import.meta.url))

// Il sito pronto finisce in dist, la cartella che Netlify pubblica.
export default defineConfig({
  base: './',
  plugins: [vue()],
  publicDir: contenuto + '/pubblici',
  resolve: { alias: { '@contenuto': contenuto } },
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 900 },
})
