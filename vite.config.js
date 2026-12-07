// @ts-check
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/defend-tomistan/',
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('/src/ui/')) return 'ui';
          if (id.includes('/src/sim/') || id.includes('/src/core/') || id.includes('/src/data/'))
            return 'game';
          return undefined;
        },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    pool: 'forks',
    execArgv: ['--expose-gc'],
  },
});
