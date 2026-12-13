import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { deployArgs } from './deploy.mjs';
import { functionNames, syncVendor, treeHash, vendorIsCurrent } from './vendor.mjs';

function tree() {
  const dir = mkdtempSync(join(tmpdir(), 'vendor-test-'));
  const from = join(dir, 'src');
  mkdirSync(join(from, 'api'), { recursive: true });
  writeFileSync(join(from, 'index.ts'), 'export const a = 1;\n');
  writeFileSync(join(from, 'api', 'rule.ts'), 'export const b = 2;\n');
  writeFileSync(join(from, 'api', 'rule.test.ts'), 'test file, not copied\n');
  return { dir, from, to: join(dir, 'vendor') };
}

test('a fresh copy is current and leaves out tests', () => {
  const { dir, from, to } = tree();
  assert.equal(vendorIsCurrent(from, to), false, 'no copy yet');
  assert.equal(syncVendor(from, to), 2);
  assert.equal(vendorIsCurrent(from, to), true);
  rmSync(dir, { recursive: true, force: true });
});

test('a changed, added or removed source makes the copy stale', () => {
  const { dir, from, to } = tree();
  syncVendor(from, to);
  writeFileSync(join(from, 'api', 'rule.ts'), 'export const b = 3;\n');
  assert.equal(vendorIsCurrent(from, to), false, 'changed');
  syncVendor(from, to);
  writeFileSync(join(from, 'extra.ts'), 'export {};\n');
  assert.equal(vendorIsCurrent(from, to), false, 'added');
  syncVendor(from, to);
  rmSync(join(to, 'index.ts'));
  assert.equal(vendorIsCurrent(from, to), false, 'removed from the copy');
  rmSync(dir, { recursive: true, force: true });
});

test('the hash depends on paths, not only on bytes', () => {
  const { dir, from } = tree();
  const before = treeHash(from);
  rmSync(join(from, 'index.ts'));
  writeFileSync(join(from, 'moved.ts'), 'export const a = 1;\n');
  assert.notEqual(treeHash(from), before);
  rmSync(dir, { recursive: true, force: true });
});

test('deploy arguments: named functions or all, flags passed on', () => {
  const known = ['health', 'start-attempt'];
  assert.deepEqual(deployArgs(['--project-ref', 'ref', '--use-api'], known), [
    'functions',
    'deploy',
    'health',
    'start-attempt',
    '--project-ref',
    'ref',
    '--use-api',
  ]);
  assert.deepEqual(deployArgs(['health', '--use-api'], known), [
    'functions',
    'deploy',
    'health',
    '--use-api',
  ]);
});

test('the repository functions are found', () => {
  const names = functionNames();
  assert.ok(names.includes('start-attempt'));
  assert.ok(!names.some((n) => n.startsWith('_') || n === 'tests'));
});
