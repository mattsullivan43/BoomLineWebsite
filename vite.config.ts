import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import blog from './scripts/blog/vite-plugin.mjs'

// Custom domain (boomline.co) → root base.
export default defineConfig({
  base: '/',
  // blog(): published posts from content/blog, rendered at build time.
  plugins: [react(), tailwindcss(), blog()],
  // Manifest lets scripts/prerender.mjs preload each page's own chunk.
  build: { manifest: true },
})
