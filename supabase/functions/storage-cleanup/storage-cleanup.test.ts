import assert from 'node:assert/strict';
import type { FileCleanupStore, StoredFile } from '../_shared/file_cleanup.ts';
import { createScheduledHandler } from '../_shared/scheduled.ts';
import { BATCH, type CleanupDeps, spec } from './logic.ts';

const SECRET = 'cron-secret-for-the-tests';

class FakeFiles implements FileCleanupStore {
  removed: StoredFile[] = [];
  constructor(public waiting: StoredFile[]) {}
  batch(limit: number) {
    return Promise.resolve(this.waiting.slice(0, limit));
  }
  remove(bucket: string, paths: string[]) {
    for (const path of paths) this.removed.push({ bucket, path });
    return Promise.resolve();
  }
  done(files: StoredFile[]) {
    this.waiting = this.waiting.filter(
      (w) => !files.some((f) => f.bucket === w.bucket && f.path === w.path),
    );
    return Promise.resolve();
  }
}

function files(n: number, bucket = 'attachments'): StoredFile[] {
  return Array.from({ length: n }, (_, i) => ({ bucket, path: `lesson/file-${i}.pdf` }));
}

async function run(deps: CleanupDeps, body: unknown, token: string | null = SECRET) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await createScheduledHandler(
    spec,
    () => deps,
  )(new Request('http://localhost/fn', { method: 'POST', headers, body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
}

function setup(waiting: StoredFile[]) {
  const fake = new FakeFiles(waiting);
  const errors: string[] = [];
  const deps: CleanupDeps = {
    files: fake,
    cronSecret: SECRET,
    log: { error: (event) => void errors.push(event) },
  };
  return { fake, deps, errors };
}

Deno.test(
  'storage-cleanup: removes the waiting files bucket by bucket and clears the queue',
  async () => {
    const { fake, deps } = setup([...files(2), ...files(1, 'captions')]);
    const res = await run(deps, {});
    assert.deepEqual(res.body, { data: { removed: 3, more: false } });
    assert.deepEqual(fake.removed.map((f) => f.bucket).sort(), [
      'attachments',
      'attachments',
      'captions',
    ]);
    assert.equal(fake.waiting.length, 0);
  },
);

Deno.test('storage-cleanup: stops after max_batches and says there is more', async () => {
  const { fake, deps } = setup(files(BATCH * 3));
  const res = await run(deps, { max_batches: 2 });
  assert.deepEqual(res.body, { data: { removed: BATCH * 2, more: true } });
  assert.equal(fake.waiting.length, BATCH);
});

Deno.test('storage-cleanup: only the cron secret gets in; users and strangers do not', async () => {
  for (const token of [null, 'wrong', 'admin:aal2']) {
    const { fake, deps } = setup(files(1));
    const res = await run(deps, {}, token);
    assert.equal(res.status, 401);
    assert.equal(fake.removed.length, 0);
  }
  const { fake, deps } = setup(files(1));
  deps.cronSecret = null;
  assert.equal((await run(deps, {})).status, 401);
  assert.equal(fake.removed.length, 0);
});

Deno.test('storage-cleanup: refuses unknown fields and logs failures without details', async () => {
  const { deps, errors } = setup(files(1));
  assert.equal((await run(deps, { bucket: 'attachments' })).body.error?.code, 'bad_request');
  deps.files.remove = () => Promise.reject(new Error('storage.remove: a path with a name in it'));
  const res = await run(deps, {});
  assert.equal(res.status, 500);
  assert.deepEqual(res.body.error, { code: 'internal', message: res.body.error.message });
  assert.deepEqual(errors, ['storage-cleanup.failed']);
});
