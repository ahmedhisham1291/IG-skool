import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  DEPLOYERS,
  DEPLOY_STEPS,
  deployedBy,
  isServerFile,
  latestVerdict,
  verdict,
} from './server-check.mjs';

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

const job = (...steps) => ({
  jobs: [{ steps: steps.map(([name, conclusion]) => ({ name, conclusion })) }],
});

test('only a run whose deploy step ran counts as a deploy', () => {
  const step = DEPLOY_STEPS['deploy-test-server.yml'];
  assert.equal(
    deployedBy(job(['Is the test server set up', 'success'], [step, 'success']), step),
    true,
  );
  // The gate turned the run off (no SUPABASE_ACCESS_TOKEN): green, but nothing was deployed.
  assert.equal(
    deployedBy(job(['Is the test server set up', 'success'], [step, 'skipped']), step),
    false,
  );
  assert.equal(deployedBy(job([step, 'failure']), step), false);
  assert.equal(deployedBy({ jobs: [] }, step), false);
  assert.equal(deployedBy({}, step), false);
});

test('the deploy step names match the workflows', () => {
  for (const file of [...DEPLOYERS.test, ...DEPLOYERS.production]) {
    const yml = readFileSync(new URL(`../../.github/workflows/${file}`, import.meta.url), 'utf8');
    assert.ok(DEPLOY_STEPS[file], file);
    assert.ok(
      yml.includes(`- name: ${DEPLOY_STEPS[file]}\n`),
      `${file} has no step ${DEPLOY_STEPS[file]}`,
    );
  }
});

test('a commit is the latest server code unless main changed server files after it', () => {
  assert.equal(latestVerdict({ status: 'identical' }).current, true);
  assert.equal(latestVerdict({ status: 'ahead', files: files('content/a.md') }).current, true);
  const older = latestVerdict({ status: 'ahead', files: files('supabase/functions/a/index.ts') });
  assert.equal(older.current, false);
  assert.deepEqual(older.files, ['supabase/functions/a/index.ts']);
});
