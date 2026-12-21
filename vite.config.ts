import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Single centralized base path for GitHub Pages subdirectory deployment.
// Override with VITE_BASE_PATH="/" when deploying to a custom domain.
const basePath = process.env.VITE_BASE_PATH ?? '/Free-Website/';

export default defineConfig({
  base: basePath,
  plugins: [react()],
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    exclude: ['kokoro-js', '@huggingface/transformers', 'onnxruntime-web'],
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
