import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { shaders } from './scripts/shaders.mjs';

export default defineConfig({
  plugins: [react(), shaders()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: { '/api': 'http://localhost:8000' }, // tests/dev.py's Django; never point local dev at prod
  },
  build: { outDir: 'build' },
  test: {
    include: ['tests/frontend/**/*.test.{js,jsx}'],
    environment: 'jsdom',
    globals: true,
    setupFiles: ['tests/frontend/support/setup.js'],
  },
});
