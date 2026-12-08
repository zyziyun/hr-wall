import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        app: resolve(__dirname, 'app/index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
      },
    },
  },
  server: { port: 5175 },
  preview: { port: 4175 },
});
