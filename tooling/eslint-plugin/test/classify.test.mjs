import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isDataModulePath, isTestFile } from '../src/classify.mjs';

describe('isTestFile', () => {
  it('accepts test folders at any depth', () => {
    assert.equal(isTestFile('__tests__/home.tsx'), true);
    assert.equal(isTestFile('src/lib/__tests__/env.ts'), true);
    assert.equal(isTestFile('src/lib/__mocks__/supabase.ts'), true);
  });

  it('accepts test and spec names only at the end of the path', () => {
    assert.equal(isTestFile('src/lib/env.test.ts'), true);
    assert.equal(isTestFile('src/ui/Card.spec.tsx'), true);
    assert.equal(isTestFile('src/lib/env.test.ts.bak'), false);
    assert.equal(isTestFile('src/lib/env.test.tsx/real.ts'), false);
  });

  it('refuses look-alike folder and file names', () => {
    assert.equal(isTestFile('src/my__tests__/x.ts'), false);
    assert.equal(isTestFile('src/__tests__x/y.ts'), false);
    assert.equal(isTestFile('src/lib/contest.ts'), false);
    assert.equal(isTestFile('src/lib/env.ts'), false);
  });
});

describe('isDataModulePath', () => {
  it('marks the Supabase client and everything in src/lib/data', () => {
    assert.equal(isDataModulePath('src/lib/supabase'), true);
    assert.equal(isDataModulePath('src/lib/supabase/server.ts'), true);
    assert.equal(isDataModulePath('src/lib/data/staff-client'), true);
    assert.equal(isDataModulePath('src/lib/data'), true);
    assert.equal(isDataModulePath('src/lib/data/index.ts'), true);
  });

  it('marks extra modules by file or folder, not by name prefix', () => {
    const extra = ['src/lib/supabase', 'src/lib/data', 'src/lib/db', 'src/lib/functions'];
    assert.equal(isDataModulePath('src/lib/db.ts', extra), true);
    assert.equal(isDataModulePath('src/lib/functions', extra), true);
    assert.equal(isDataModulePath('src/lib/dbHelpers.ts', extra), false);
    assert.equal(isDataModulePath('src/lib/dataset.ts', extra), false);
    assert.equal(isDataModulePath('src/lib/env.ts', extra), false);
  });
});
