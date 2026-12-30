import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'jsdom',
          globals: true,
          tsconfig: './config/tsconfig.test.json',
          include: ['__tests__/*.test.ts'],
        },
      },
      {
        extends: true,
        // CommonJS packages that Vite otherwise serves unbundled, which breaks their
        // named imports in the browser before any story loads.
        optimizeDeps: { include: ['@testing-library/dom'] },
        plugins: [
          storybookTest({
            configDir: './.storybook',
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      // Real browser, real timers: can someone read the words once a fade is over?
      ...[false, true].map((reducedMotion) => ({
        test: {
          name: reducedMotion ? 'settle-reduced-motion' : 'settle-motion',
          include: ['__tests__/browser/*.test.ts'],
          provide: { reducedMotion },
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              contextOptions: { reducedMotion: reducedMotion ? 'reduce' : 'no-preference' },
            }),
            instances: [{ browser: 'chromium' }],
          },
        },
      })),
    ],
  },
});
