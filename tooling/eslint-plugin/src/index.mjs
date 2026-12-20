// Local ESLint plugin for IG Skoool. See docs/ARCHITECTURE.md for the layers it enforces.

import appBoundaries from './rules/app-boundaries.mjs';
import sharedPurity from './rules/shared-purity.mjs';

const SOURCE_FILES = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'];

const plugin = {
  meta: { name: '@ig-skool/eslint-plugin', version: '0.0.0' },
  rules: {
    'app-boundaries': appBoundaries,
    'shared-purity': sharedPurity,
  },
};

/**
 * Flat config for an app.
 * @param {{ root: string, routesDir: string, dataModules?: string[], serverModules?: string[] }}
 *   options `root` is the app folder (pass `import.meta.dirname`), `routesDir` the router folder
 *   relative to it, `dataModules` extra data-access modules, `serverModules` server readers.
 */
function app({ root, routesDir, dataModules = [], serverModules = [] }) {
  return [
    {
      name: '@ig-skool/app-boundaries',
      files: SOURCE_FILES,
      plugins: { '@ig-skool': plugin },
      rules: {
        '@ig-skool/app-boundaries': ['error', { root, routesDir, dataModules, serverModules }],
      },
    },
  ];
}

/** Flat config for packages/shared. `root` is the package folder. */
function shared({ root }) {
  return [
    {
      name: '@ig-skool/shared-purity',
      files: SOURCE_FILES,
      plugins: { '@ig-skool': plugin },
      rules: { '@ig-skool/shared-purity': ['error', { root }] },
    },
  ];
}

plugin.configs = { app, shared };

export default plugin;
