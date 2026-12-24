import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = {
  '/api': { target: process.env.VITE_API_PROXY || 'http://localhost:5000', changeOrigin: true },
  '/uploads': { target: process.env.VITE_API_PROXY || 'http://localhost:5000', changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 8443, proxy },
  preview: { host: '127.0.0.1', port: 8443, proxy },
});
