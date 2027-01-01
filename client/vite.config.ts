import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/weather': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/geocoding': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/air-quality': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
