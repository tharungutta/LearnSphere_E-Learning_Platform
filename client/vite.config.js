import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Fixed, predictable dev port. strictPort makes Vite fail loudly instead of silently
// hopping to another port (which would break the API's trusted-origin allowlist).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const api = env.VITE_API_TARGET || 'http://localhost:5000';
  return {
    plugins: [react()],
    optimizeDeps: {
      include: ['recharts', 'react-is'],
    },
    server: {
      port: 5173,
      strictPort: true,
      // Set VITE_LAN=true to expose on your network (then add your LAN URL to ALLOWED_ORIGINS on the server).
      host: env.VITE_LAN === 'true' ? true : 'localhost',
      proxy: {
        '/api': { target: api, changeOrigin: false },
        '/uploads': { target: api, changeOrigin: false },
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
      proxy: {
        '/api': { target: api, changeOrigin: false },
        '/uploads': { target: api, changeOrigin: false },
      },
    },
  };
});
