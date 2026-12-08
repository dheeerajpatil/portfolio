import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from https://<user>.github.io/portfolio/ by default.
// Set VITE_BASE_PATH=/ when deploying to a custom domain.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Local dev: requests to /api/* are forwarded to the PHP API in XAMPP, so the
  // browser sees one origin and the admin session cookie just works.
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost/portfolio-api';
  const target = new URL(apiTarget);
  const proxy = {
    '/api': {
      target: target.origin,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, target.pathname.replace(/\/$/, '')),
    },
  };
  return {
    base: env.VITE_BASE_PATH || '/portfolio/',
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  };
});
