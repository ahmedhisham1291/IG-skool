// The recheck of open pull requests after a merge (tooling/migration-order/recheck.mjs).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { overtaken, recheck } from './recheck.mjs';

const MAIN = ['20261214090000_a.sql', '20261215120000_b.sql'];
const file = (name, status = 'added') => ({ filename: `supabase/migrations/${name}`, status });

test('only a pull request whose own migration is not after main is overtaken', () => {
  const pulls = [
    { number: 1, sha: 'one', files: [file('20261215110000_x.sql')] },
    { number: 2, sha: 'two', files: [file('20261215130000_y.sql')] },
    { number: 3, sha: 'three', files: [{ filename: 'README.md', status: 'modified' }] },
    { number: 4, sha: 'four', files: [file('20261215110000_z.sql', 'removed')] },
    // A migration that is on main under the same name is not the branch's own.
    { number: 5, sha: 'five', files: [file(MAIN[0])] },
  ];
  assert.deepEqual(overtaken(pulls, MAIN), [
    { number: 1, sha: 'one', newest: '20261215120000', early: ['20261215110000_x.sql'] },
  ]);
});

test('the overtaken head gets a failed check that says what to do, and no other does', async () => {
  const posted = [];
  const api = async (method, path, body) => {
    if (method === 'POST') return posted.push([path, body]);
    if (path.startsWith('/pulls?')) {
      return [
        { number: 1, head: { sha: 'one' } },
        { number: 2, head: { sha: 'two' } },
      ];
    }
    return [file(path.startsWith('/pulls/1/') ? '20261215110000_x.sql' : '20261216000000_y.sql')];
  };
  await recheck(api, MAIN);
  assert.equal(posted.length, 1);
  const [path, check] = posted[0];
  assert.equal(path, '/check-runs');
  assert.equal(check.head_sha, 'one');
  assert.equal(check.conclusion, 'failure');
  assert.match(check.output.summary, /20261215110000_x\.sql.*greater number/);
});

test('every page of the open pull requests is read', async () => {
  const seen = [];
  const api = async (method, path) => {
    if (!path.startsWith('/pulls?')) return [];
    seen.push(path);
    return seen.length === 1
      ? Array.from({ length: 100 }, (_, i) => ({ number: i, head: { sha: String(i) } }))
      : [];
  };
  await recheck(api, MAIN);
  assert.equal(seen.length, 2);
});
