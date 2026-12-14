// Sorts the files a merge changed into what an over-the-air update can carry and what needs a new
// build of the phone app (docs/APP_UPDATES.md, docs/adr/0064).
//   none     nothing that ships in the phone app changed (docs, tests, the web panel...)
//   js       only JavaScript and assets that ship in the app bundle: an update can carry it
//   native   native code or native configuration changed: only a new build can carry it
// The runtime version (the fingerprint) is the real guard; this gives the reason in plain words.
// Run: node scripts/app-update/native-changes.mjs <base sha> <head sha>   (prints JSON)

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MOBILE = 'apps/mobile/';
const MOBILE_PACKAGE = 'apps/mobile/package.json';

/** Files whose change always needs a new build, with the reason shown in the run summary. */
const NATIVE_FILES = {
  'apps/mobile/app.config.ts': 'the native app configuration (apps/mobile/app.config.ts) changed',
  'apps/mobile/app.json': 'the native app configuration (apps/mobile/app.json) changed',
  'apps/mobile/eas.json': 'the build settings (apps/mobile/eas.json) changed',
  'apps/mobile/fingerprint.config.js': 'the fingerprint settings changed',
  'apps/mobile/.fingerprintignore': 'the fingerprint settings changed',
};
const NATIVE_DIRS = {
  'apps/mobile/ios/': 'native iOS code changed',
  'apps/mobile/android/': 'native Android code changed',
  'apps/mobile/plugins/': 'a config plugin changed',
  'patches/': 'a patched dependency changed',
};
// The icon and the splash picture are copied into the native project at build time.
const NATIVE_ASSET = /^apps\/mobile\/assets\/images\/(icon|adaptive-|splash)/;

/** Files that reach the app bundle (JavaScript, assets, dependency versions). */
const BUNDLE_PREFIXES = [
  'apps/mobile/src/',
  'apps/mobile/app/',
  'apps/mobile/assets/',
  'packages/shared/src/',
];
const BUNDLE_FILES = [
  'apps/mobile/babel.config.js',
  'apps/mobile/metro.config.js',
  'packages/shared/package.json',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
];
const NOT_SHIPPED = /(^|\/)__tests__\/|\.test\.[cm]?[jt]sx?$|\.md$/;
// Names that are native when the package cannot be looked at (removed, or not installed).
const NATIVE_NAME = /^(expo$|expo-|@expo\/|react-native|@react-native)/;

function dependencyChanges(oldPackage, newPackage) {
  const before = oldPackage?.dependencies ?? {};
  const after = newPackage?.dependencies ?? {};
  const changes = [];
  for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (!(name in after)) changes.push({ name, kind: 'removed' });
    else if (!(name in before)) changes.push({ name, kind: 'added' });
    else if (before[name] !== after[name]) changes.push({ name, kind: 'changed' });
  }
  const settings = (pkg) => JSON.stringify(pkg?.expo ?? null);
  return { changes, expoSettingsChanged: settings(oldPackage) !== settings(newPackage) };
}

/**
 * @param {string[]} files changed paths, relative to the repository root
 * @param {{ oldMobilePackage?: object, newMobilePackage?: object,
 *           isNativePackage?: (name: string) => boolean | undefined }} context
 * @returns {{ verdict: 'none' | 'js' | 'native', reasons: string[] }}
 */
export function classifyChanges(files, context = {}) {
  const native = new Set();
  let js = false;
  const isNative = (name) => context.isNativePackage?.(name) ?? NATIVE_NAME.test(name);

  for (const file of files) {
    if (NATIVE_FILES[file]) {
      native.add(NATIVE_FILES[file]);
      continue;
    }
    const dir = Object.keys(NATIVE_DIRS).find((prefix) => file.startsWith(prefix));
    if (dir) {
      native.add(NATIVE_DIRS[dir]);
      continue;
    }
    if (NATIVE_ASSET.test(file)) {
      native.add('the app icon or the splash picture changed');
      continue;
    }
    if (file === MOBILE_PACKAGE) {
      const { changes, expoSettingsChanged } = dependencyChanges(
        context.oldMobilePackage,
        context.newMobilePackage,
      );
      if (expoSettingsChanged)
        native.add('the "expo" settings of apps/mobile/package.json changed');
      for (const { name, kind } of changes) {
        if (name === 'expo') native.add('the Expo SDK version changed');
        else if (kind === 'removed' && NATIVE_NAME.test(name)) native.add(`${name} was removed`);
        else if (kind !== 'removed' && isNative(name))
          native.add(`native package ${name} was ${kind}`);
        else js = true;
      }
      continue;
    }
    if (NOT_SHIPPED.test(file)) continue;
    if (BUNDLE_FILES.includes(file) || BUNDLE_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      js = true;
    }
  }
  if (native.size > 0) return { verdict: 'native', reasons: [...native].sort() };
  return { verdict: js ? 'js' : 'none', reasons: [] };
}

/** A package is native when it carries iOS or Android code, an Expo module or a config plugin. */
export function installedPackageIsNative(root, name) {
  const dir = join(root, MOBILE, 'node_modules', name);
  if (!existsSync(join(dir, 'package.json'))) return undefined;
  const markers = [
    'ios',
    'android',
    'expo-module.config.json',
    'react-native.config.js',
    'app.plugin.js',
  ];
  if (markers.some((marker) => existsSync(join(dir, marker)))) return true;
  return readdirSync(dir).some((entry) => entry.endsWith('.podspec'));
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function packageAt(sha, path) {
  try {
    return JSON.parse(git(['show', `${sha}:${path}`]));
  } catch {
    return undefined;
  }
}

function main([base, head]) {
  if (!base || !head) throw new Error('Use: native-changes.mjs <base sha> <head sha>');
  const files = git(['diff', '--name-only', base, head]).split('\n').filter(Boolean);
  const result = classifyChanges(files, {
    oldMobilePackage: packageAt(base, MOBILE_PACKAGE),
    newMobilePackage: packageAt(head, MOBILE_PACKAGE),
    isNativePackage: (name) => installedPackageIsNative(process.cwd(), name),
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2));
