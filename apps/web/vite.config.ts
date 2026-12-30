import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.resolve(__dirname, '../..');
const rootPkg = JSON.parse(
  fs.readFileSync(path.resolve(rootDir, 'package.json'), 'utf8'),
) as { version?: string };

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(rootPkg.version ?? '0.1.0'),
  },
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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/echarts') ||
            id.includes('node_modules/zrender')
          ) {
            return 'vendor-echarts';
          }
          if (id.includes('node_modules/antd') || id.includes('node_modules/rc-')) {
            return 'vendor-antd';
          }
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/react-router')
          ) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
});
