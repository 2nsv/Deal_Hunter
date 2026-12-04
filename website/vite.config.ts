import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configured with relative base './' so assets and JSON fetches work identically
// on localhost and GitHub Pages subpaths (e.g., /NHA-5-020/).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    watch: {
      ignored: ['**/upload/**', '**/public/data/**'],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'charts';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-router')) {
            return 'vendor';
          }
        },
      },
    },
  },
});
