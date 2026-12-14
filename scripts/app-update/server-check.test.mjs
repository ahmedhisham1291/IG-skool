import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEPLOYERS, isServerFile, verdict } from './server-check.mjs';

const files = (...names) => names.map((filename) => ({ filename }));

test('server files are functions, migrations and the shared package, not tests', () => {
  assert.equal(isServerFile('supabase/functions/start-attempt/schema.ts'), true);
  assert.equal(isServerFile('supabase/migrations/20261214170000_content_unit_tests.sql'), true);
  assert.equal(isServerFile('packages/shared/src/api/attempts.ts'), true);
  assert.equal(isServerFile('packages/shared/src/marking/mark.test.ts'), false);
  assert.equal(isServerFile('apps/mobile/src/features/quiz/api/start.ts'), false);
  assert.equal(isServerFile('docs/APP_UPDATES.md'), false);
});

test('a server at or after the commit is current', () => {
  assert.equal(verdict({ status: 'identical' }).current, true);
  assert.equal(
    verdict({ status: 'behind', files: files('supabase/functions/x/index.ts') }).current,
    true,
  );
});

test('app-only changes after the deployed commit do not need a deploy', () => {
  assert.equal(
    verdict({ status: 'ahead', files: files('apps/mobile/src/a.ts', 'docs/b.md') }).current,
    true,
  );
});

test('a server change after the deployed commit is refused, with the files', () => {
  const v = verdict({
    status: 'ahead',
    files: files('apps/mobile/src/a.ts', 'supabase/functions/start-attempt/schema.ts'),
  });
  assert.equal(v.current, false);
  assert.deepEqual(v.files, ['supabase/functions/start-attempt/schema.ts']);
  assert.equal(
    verdict({ status: 'diverged', files: files('supabase/migrations/1.sql') }).current,
    false,
  );
});

test('a cut list of 300 files is never taken as current', () => {
  const many = Array.from({ length: 300 }, (_, i) => ({ filename: `apps/mobile/src/f${i}.ts` }));
  assert.equal(verdict({ status: 'ahead', files: many }).current, false);
});

test('production is checked only against the production workflow', () => {
  assert.deepEqual(DEPLOYERS.production, ['production-environment.yml']);
  assert.ok(!DEPLOYERS.test.includes('production-environment.yml'));
});
