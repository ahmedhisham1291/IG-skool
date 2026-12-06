import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import igSkool from '@ig-skool/eslint-plugin';

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  prettier,
  // No imports from the apps, no platform modules, no I/O (docs/ARCHITECTURE.md).
  igSkool.configs.shared({ root: import.meta.dirname }),
);
