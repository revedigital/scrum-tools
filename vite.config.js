import { defineConfig } from 'vite';

// Keep Vite's host validation enabled. For an AI Studio reverse proxy,
// set __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS to the exact preview hostname.
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    ...(process.env.TOOLS_API_PROXY ? { proxy: { '/api': { target: process.env.TOOLS_API_PROXY, changeOrigin: false } } } : {}),
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
});
