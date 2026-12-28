// Every job that runs in the GitHub environment "production" first needs a green CI of its own
// commit (docs/adr/0091, addendum on runs by hand). Reads the workflow files as text, like the
// other workflow checks here. Run by CI (the checks job).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../.github/workflows/', import.meta.url);

/** The runs that do not wait for CI: what each does, and the only words its job may use for it. */
const EXEMPT = {
  // Undoing a bad update must work while CI is red or running, and sends no code of the commit;
  // the check reads the token, the project and the EAS values and sends nothing.
  'app-update.yml/production': ['rollback', 'check'],
};

const jobsOf = (yml) =>
  yml
    .slice(yml.indexOf('\njobs:\n') + 7)
    .replace(/^ *#.*\n/gm, '')
    .split(/\n(?= {2}[\w-]+:\n)/)
    .map((text) => ({ id: /^ *([\w-]+):/m.exec(text)[1], text: `${text}\n` }));

const production = [];
for (const file of readdirSync(dir).filter((name) => /\.ya?ml$/.test(name))) {
  const jobs = jobsOf(readFileSync(new URL(file, dir), 'utf8'));
  for (const job of jobs) {
    if (!/^ {4}environment:/m.test(job.text)) continue;
    // The name is written out, so that this test cannot miss a job.
    assert.match(job.text, /^ {4}environment: production$/m, `${file}/${job.id}`);
    production.push({ file, jobs, ...job, key: `${file}/${job.id}` });
  }
}

test('the jobs in the environment production are the ones known here', () => {
  assert.deepEqual(production.map((job) => job.key).sort(), [
    'app-build.yml/production',
    'app-build.yml/production-android',
    'app-update.yml/production',
    'production-environment.yml/deploy',
    'publish-lessons-production.yml/publish',
  ]);
});

for (const { key, text, jobs } of production) {
  test(`${key} needs a green CI of its commit`, () => {
    const needs = /^ {4}needs: ([\w-]+)$/m.exec(text)?.[1];
    assert.ok(needs, 'needs no job');
    const ask = jobs.find((job) => job.id === needs).text;
    assert.match(ask, /HEAD_SHA: \$\{\{ github\.sha \}\}\n/);
    assert.match(ask, /run: node scripts\/app-update\/production-follows-ci\.mjs ci\n/);
    // It asks outside the environment, with no secret, and its answer cannot be waved through.
    assert.doesNotMatch(ask, /^ {4}environment:/m);
    assert.doesNotMatch(ask, /secrets\.|continue-on-error|: write/);
    assert.doesNotMatch(text, /continue-on-error/);
    const [, condition] = /^ {4}if: (.+)$/m.exec(text);
    const asked = /^ {4}if: (.+)$/m.exec(ask)[1];
    if (!EXEMPT[key]) {
      // Without a status function GitHub skips the job unless the job it needs succeeded.
      assert.doesNotMatch(condition, /always\(\)|cancelled\(\)|failure\(\)/);
      return;
    }
    const free = EXEMPT[key].map((action) => `inputs.action == '${action}'`).join(' || ');
    assert.ok(condition.includes('!cancelled() && '), condition);
    assert.ok(condition.includes(` && (${free} || needs.${needs}.result == 'success')`), condition);
    assert.doesNotMatch(condition, /always\(\)|failure\(\)/);
    for (const action of EXEMPT[key]) assert.ok(asked.includes(`inputs.action != '${action}'`));
  });
}

test('a run that waits for CI keeps its queue for two minutes at most, so a rollback never waits long', () => {
  for (const { key, file, jobs } of production) {
    if (file === 'production-environment.yml') continue; // nothing else shares its queue
    const ask = jobs.find((job) => job.id === 'ci').text;
    for (const name of ['CI_WAIT_S', 'ABSENT_S']) {
      assert.ok(Number(new RegExp(`${name}: '(\\d+)'`).exec(ask)[1]) <= 120, key);
    }
  }
});
