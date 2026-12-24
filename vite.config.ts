import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('three')) return 'three-vendor';
          if (id.includes('motion')) return 'motion-vendor';
          if (id.includes('lucide-react')) return 'icons-vendor';
          if (
            id.includes('react-dom') ||
            id.includes('react-router') ||
            /\/react\//.test(id)
          ) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
