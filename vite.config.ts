import { defineConfig } from 'vite'
import { pdfjsAssets } from 'reader-core/vite-pdfjs'

export default defineConfig({
  // pdf.js (for PDF books) fetches its worker, layer CSS, cmaps, fonts and image decoders from /pdfjs/;
  // the plugin copies them into the build and serves them in dev.
  plugins: [pdfjsAssets()],
  clearScreen: false,
  server: { port: 1420, strictPort: true },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    // Mermaid's diagram chunks (elk, katex, ...) are lazy-loaded on demand via
    // dynamic import(), so chunks over the default 500 kB limit are expected.
    chunkSizeWarningLimit: 1600,
  },
})
