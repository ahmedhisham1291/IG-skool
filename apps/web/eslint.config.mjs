import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import igSkool from '@ig-skool/eslint-plugin';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Layers and feature boundaries (docs/ARCHITECTURE.md). Routes live in src/app/.
  igSkool.configs.app({ root: import.meta.dirname, routesDir: 'src/app' }),
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
