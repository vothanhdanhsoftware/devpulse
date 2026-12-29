import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.resolve(__dirname, '../..');

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: path.resolve(__dirname, 'postcss.config.cjs'),
  },
  resolve: {
    alias: {
      '@devpulse/shared-types': path.resolve(rootDir, 'shared/shared-types/src/index.ts'),
      '@devpulse/shared-constants': path.resolve(
        rootDir,
        'shared/shared-constants/src/index.ts',
      ),
      '@devpulse/shared-utils': path.resolve(rootDir, 'shared/shared-utils/src/index.ts'),
      '@devpulse/shared-validation': path.resolve(
        rootDir,
        'shared/shared-validation/src/index.ts',
      ),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '^/api(/|$)': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: path.resolve(rootDir, 'dist/apps/web'),
    emptyOutDir: true,
  },
});
