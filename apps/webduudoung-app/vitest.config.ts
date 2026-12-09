/// <reference types='vitest' />
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, transformWithOxc } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(() => ({
  root: resolve(import.meta.dirname, '../..'),
  cacheDir: resolve(
    import.meta.dirname,
    '../../node_modules/.vite/apps/webduudoung-app',
  ),
  resolve: {
    tsconfigPaths: true,
    alias: {
      '~': resolve(import.meta.dirname, 'app'),
      '/assets': resolve(import.meta.dirname, 'app/assets'),
      '#imports': resolve(import.meta.dirname, 'tests/support/nuxt-imports.ts'),
      h3: fileURLToPath(import.meta.resolve('h3')),
    },
  },
  plugins: [
    vue(),
    {
      name: 'nuxt-test-environment',
      enforce: 'post',
      transform(code, id) {
        if (
          !code.includes('import.meta.client') &&
          !code.includes('import.meta.server')
        ) {
          return;
        }
        return transformWithOxc(code, id, {
          define: {
            'import.meta.client': 'globalThis.__NUXT_TEST_CLIENT__',
            'import.meta.server': 'globalThis.__NUXT_TEST_SERVER__',
          },
          sourcemap: true,
        });
      },
    },
  ],
  test: {
    name: '@webduudoung/webduudoung-app',
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['apps/webduudoung-app/tests/support/nuxt-environment.ts'],
    include: [
      'apps/webduudoung-app/{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
    ],
    reporters: ['verbose'],
    coverage: {
      enabled: false,
      include: [
        'apps/webduudoung-app/app/**/*.{ts,vue}',
        'apps/webduudoung-app/server/**/*.ts',
      ],
      exclude: ['**/*.d.ts', '**/*.spec.ts', '**/*.test.ts'],
      reportsDirectory: resolve(
        import.meta.dirname,
        'test-output/vitest/coverage',
      ),
      provider: 'v8' as const,
      reporter: ['text', 'text-summary', 'html'],
    },
  },
}));
