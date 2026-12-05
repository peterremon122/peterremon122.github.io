
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Plugin to automatically copy dist/index.html to dist/404.html after build
function spaFallbackPlugin() {
  return {
    name: 'spa-fallback-copy',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      const fallbackPath = path.join(distDir, '404.html');

      if (fs.existsSync(indexPath)) {
        fs.copyFileSync(indexPath, fallbackPath);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), spaFallbackPlugin()],

  base: '/',

  server: {
    port: 5173,
    strictPort: true,
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three';
          }

          if (id.includes('node_modules')) {
            if (id.includes('react-router-dom') || id.includes('@remix-run/router')) {
              return 'router';
            }

            if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
              return 'vendor';
            }
          }
        },
      },
    },
  },

  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
