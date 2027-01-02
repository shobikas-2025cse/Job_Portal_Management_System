import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'hirele-api-config',
      apply: 'build',
      configResolved({ env }) {
        const url = URL.canParse(env.VITE_API_URL) ? new URL(env.VITE_API_URL) : null;
        if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
            url.search || url.hash || !url.pathname.replace(/\/$/, '').endsWith('/api')) {
          throw new Error('Set VITE_API_URL to the full backend URL ending in /api before building.');
        }
      },
    },
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
