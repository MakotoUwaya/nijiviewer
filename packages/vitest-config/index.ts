import { resolve } from 'node:path';

import { chromaticPlugin } from '@chromatic-com/vitest/plugin';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import type { UserConfig } from 'vitest/config';

interface CoverageThresholds {
  lines?: number;
  statements?: number;
  functions?: number;
  branches?: number;
}

interface AppVitestConfigOptions {
  /** アプリのルート絶対パス。`fileURLToPath(new URL('.', import.meta.url))` を渡す。 */
  appDir: string;
  /** カバレッジ計測対象のディレクトリ glob（例: `app/**\/*.{ts,tsx}`）。 */
  coverageInclude: string[];
  /** カバレッジしきい値。アプリごとに退行検知の基準を設定する（省略時は thresholds なし）。 */
  coverageThresholds?: CoverageThresholds;
  /** Chromatic Visual Testing プラグインを有効化するかどうか（デフォルト: false）。 */
  chromatic?: boolean;
}

const COVERAGE_EXCLUDE = [
  '**/*.{stories,test,spec}.{ts,tsx}',
  '**/*.d.ts',
  '**/types/**',
  '**/.storybook/**',
  '**/test/**',
  '**/.next/**',
  '**/coverage/**',
  '**/.vitest/**',
  '**/*.config.{ts,mts,js,mjs,cjs}',
];

export function defineAppVitestConfig({
  appDir,
  coverageInclude,
  coverageThresholds,
  chromatic = false,
}: AppVitestConfigOptions): UserConfig {
  const alias = { '@': appDir };
  const isUnitOnly = process.env.VITEST_UNIT_ONLY === '1';

  return {
    resolve: { alias },
    test: {
      projects: [
        {
          plugins: [react()],
          resolve: { alias },
          test: {
            name: 'unit',
            environment: 'jsdom',
            setupFiles: [resolve(appDir, 'test/setup.ts')],
            include: ['**/*.{test,spec}.{ts,tsx}'],
            exclude: ['**/node_modules/**', '**/dist/**', 'test/e2e/**', '.next/**'],
          },
        },
        ...(isUnitOnly
          ? []
          : [
              {
                plugins: [
                  storybookTest({ configDir: resolve(appDir, '.storybook') }),
                  ...(chromatic ? [chromaticPlugin({ turboSnap: true })] : []),
                ],
                resolve: { alias },
                test: {
                  name: 'storybook',
                  browser: {
                    enabled: true,
                    provider: playwright(),
                    headless: true,
                    instances: [{ browser: 'chromium' }],
                  },
                  api: {
                    port: 51300,
                    strictPort: false,
                    host: '127.0.0.1',
                  },
                },
              },
            ]),
      ],
      coverage: {
        provider: 'v8',
        extension: ['.ts', '.tsx'],
        reporter: ['text', 'json', 'json-summary', 'html'],
        reportsDirectory: resolve(appDir, 'coverage'),
        include: coverageInclude,
        exclude: COVERAGE_EXCLUDE,
        ...(coverageThresholds ? { thresholds: coverageThresholds } : {}),
      },
    },
  };
}
