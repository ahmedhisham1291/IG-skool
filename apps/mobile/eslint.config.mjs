import { defineConfig } from 'eslint/config';
import expoConfig from 'eslint-config-expo/flat.js';
import prettier from 'eslint-config-prettier';
import igSkool from '@ig-skool/eslint-plugin';

export default defineConfig([
  expoConfig,
  prettier,
  // Layers and feature boundaries (docs/ARCHITECTURE.md). Routes live in app/. The database and
  // function callers count as data access, like src/lib/supabase (W37).
  igSkool.configs.app({
    root: import.meta.dirname,
    routesDir: 'app',
    dataModules: ['src/lib/db', 'src/lib/functions'],
  }),
  {
    // The icon package's main entry loads all of its icons at the start (docs/adr/0154).
    files: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'lucide-react-native',
              message: "Take icons from '@/ui/icons', and add a new one there.",
              allowTypeImports: true,
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      'dist/**',
      '.screenshots/**',
      '.expo/**',
      'ios/**',
      'android/**',
      'expo-env.d.ts',
      'src/**/*.generated.ts',
    ],
  },
]);
