import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // React pide /api y Vite reenvía la solicitud a Spring Boot.
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true
      }
    }
  }
});

