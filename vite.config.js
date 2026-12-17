import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves this project beneath /<repository>/.
  base: '/3D-stadium-Booking/',
  server: {
    host: '127.0.0.1',
    port: 5176,
    strictPort: true,
  },
});
