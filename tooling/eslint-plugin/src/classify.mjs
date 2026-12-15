// Pure helpers that place a file in the layers of CLAUDE.md ("Architecture rules").
// Paths are posix paths relative to the package root (apps/mobile, apps/web or packages/shared).

import path from 'node:path';

/** Layer rank: a file may import from its own rank or lower, never higher. */
export const LAYER_RANK = {
  routes: 5,
  entry: 5,
  features: 4,
  ui: 3,
  lib: 2,
  strings: 1,
};

/** Rank of the folders inside one feature. `index` is the public face and sits on top. */
export const FEATURE_PART_RANK = {
  model: 0,
  api: 1,
  hooks: 2,
  components: 3,
  screens: 4,
  index: 5,
};

export const FEATURE_PARTS = Object.keys(FEATURE_PART_RANK).filter((p) => p !== 'index');

const SOURCE_EXT = /\.(?:[cm]?[jt]sx?)$/;
// A test lives in a __tests__ or __mocks__ folder at any depth, or is named *.test.* / *.spec.*.
const TEST_FOLDER = /(?:^|\/)(?:__tests__|__mocks__)\//;
const TEST_NAME = /\.(?:test|spec)\.[cm]?[jt]sx?$/;

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function isTestFile(rel) {
  return TEST_FOLDER.test(rel) || TEST_NAME.test(rel);
}

function stripExt(rel) {
  return rel.replace(SOURCE_EXT, '');
}

/**
 * Classify a path relative to an app root.
 * @param {string} rel posix path relative to the app root, with or without extension
 * @param {{ routesDir: string }} options
 */
export function classifyAppPath(rel, { routesDir }) {
  if (isTestFile(rel)) return { layer: 'test' };
  if (rel === routesDir || rel.startsWith(`${routesDir}/`)) return { layer: 'routes' };

  const feature = /^src\/features\/([^/]+)(?:\/(.*))?$/.exec(rel);
  if (feature) {
    const name = feature[1];
    const rest = stripExt(feature[2] ?? 'index');
    const first = rest.split('/')[0];
    let part;
    if (rest === 'index') part = 'index';
    else if (FEATURE_PARTS.includes(first)) part = first;
    // A loose file next to the folders (for example `strings.ts`) counts as model: pure and low.
    else part = 'model';
    return { layer: 'features', feature: name, part };
  }
  if (rel.startsWith('src/ui/') || rel === 'src/ui') return { layer: 'ui' };
  if (rel.startsWith('src/lib/') || rel === 'src/lib') return { layer: 'lib' };
  if (/^src\/strings(?:\.[cm]?[jt]sx?)?$/.test(rel)) return { layer: 'strings' };
  if (rel.startsWith('src/')) return { layer: 'entry' };
  return { layer: 'outside' };
}

/**
 * Resolve an import string to a path relative to the package root.
 * Returns `{ kind: 'internal', rel }`, `{ kind: 'escape' }` for a relative path that leaves
 * the package, or `{ kind: 'module', name }` for a bare module specifier.
 */
export function resolveSource(source, { root, filename, alias = '@/', aliasTarget = 'src/' }) {
  if (alias && source.startsWith(alias)) {
    return { kind: 'internal', rel: aliasTarget + source.slice(alias.length) };
  }
  if (source.startsWith('.') || source.startsWith('/')) {
    const abs = path.resolve(path.dirname(filename), source);
    const rel = toPosix(path.relative(root, abs));
    if (rel.startsWith('..') || path.isAbsolute(rel)) return { kind: 'escape' };
    return { kind: 'internal', rel };
  }
  return { kind: 'module', name: source };
}

/** The package name of a bare specifier: `@scope/name/x` -> `@scope/name`, `name/x` -> `name`. */
export function packageName(spec) {
  const parts = spec.split('/');
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * Modules that hand out data access (a Supabase client, a function caller, a staff client), by
 * path relative to the app root. A folder marks everything inside it; a file marks itself with or
 * without its extension. `src/lib/supabase` and `src/lib/data/` are always data access.
 */
export const DEFAULT_DATA_MODULES = ['src/lib/supabase', 'src/lib/data'];

export function isDataModulePath(rel, dataModules = DEFAULT_DATA_MODULES) {
  const bare = stripExt(rel).replace(/\/index$/, '');
  return dataModules.some((m) => bare === m || bare.startsWith(`${m}/`));
}

/**
 * Whether a path is one of an app's server readers: modules that read data with their own client
 * and hand back plain values (the panel's signed-in staff member, its feature switches). Each is
 * named exactly, without its extension; a folder's index is named by the folder.
 */
export function isServerModulePath(rel, serverModules = []) {
  const bare = stripExt(rel).replace(/\/index$/, '');
  return serverModules.includes(bare);
}
