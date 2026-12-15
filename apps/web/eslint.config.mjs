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
  // Server readers (G-8): they read Supabase with their own client and hand back plain values,
  // so routes may call them and pass the result down; components, screens and hooks may not.
  // The access index re-exports the signed-in staff member; the proxy imports access/guard itself.
  igSkool.configs.app({
    root: import.meta.dirname,
    routesDir: 'src/app',
    serverModules: [
      'src/lib/access',
      'src/lib/access/staff',
      'src/lib/access/guard',
      'src/lib/access/require-role',
      'src/lib/feature-switches',
    ],
  }),
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
