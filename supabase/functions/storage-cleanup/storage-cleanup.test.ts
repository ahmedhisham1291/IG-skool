import assert from 'node:assert/strict';
import type { FileCleanupStore, StoredFile } from '../_shared/file_cleanup.ts';
import { createScheduledHandler } from '../_shared/scheduled.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { setupVideo } from '../_shared/testing/fake_video.ts';
import { BATCH, type CleanupDeps, spec } from './logic.ts';

const SECRET = 'cron-secret-for-the-tests';
const NONE = { adopted: 0, cleared: 0, finished: 0 };

const key = (f: StoredFile) => `${f.bucket}:${f.path}`;

class FakeFiles implements FileCleanupStore {
  removed: StoredFile[] = [];
  /** Files whose removal failed, in the order of their last failure (storage_cleanup_failed). */
  failedLast: string[] = [];
  constructor(public waiting: StoredFile[]) {}
  /** As storage_cleanup_batch(): files that never failed first, then the oldest failure. */
  batch(limit: number) {
    const rank = (f: StoredFile) => this.failedLast.indexOf(key(f));
    const ordered = [...this.waiting].sort((a, b) => rank(a) - rank(b));
    return Promise.resolve(ordered.slice(0, limit));
  }
  failed(files: StoredFile[]) {
    const keys = files.map(key);
    this.failedLast = [...this.failedLast.filter((k) => !keys.includes(k)), ...keys];
    return Promise.resolve();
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
    video: setupVideo().deps,
    store: { audit: () => Promise.resolve() },
    now: () => new Date(),
  };
  return { fake, deps, errors };
}

Deno.test(
  'storage-cleanup: removes the waiting files bucket by bucket and clears the queue',
  async () => {
    const { fake, deps } = setup([...files(2), ...files(1, 'captions')]);
    const res = await run(deps, {});
    assert.deepEqual(res.body, { data: { removed: 3, failed: 0, more: false, uploads: NONE } });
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
  assert.deepEqual(res.body, {
    data: { removed: BATCH * 2, failed: 0, more: true, uploads: NONE },
  });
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
  deps.files.batch = () => Promise.reject(new Error('storage_cleanup_batch: a path with a name'));
  const res = await run(deps, {});
  assert.equal(res.status, 500);
  assert.deepEqual(res.body.error, { code: 'internal', message: res.body.error.message });
  assert.deepEqual(errors, ['storage-cleanup.failed']);
});

Deno.test(
  'storage-cleanup: a refused group is logged, stays queued and does not stop the rest',
  async () => {
    const stuck = { bucket: 'captions', path: 'lesson/stuck.vtt' };
    const { fake, deps } = setup([stuck, ...files(BATCH * 2)]);
    const logged: unknown[] = [];
    deps.log = { error: (event, data) => void logged.push({ event, data }) };
    const remove = fake.remove.bind(fake);
    fake.remove = (bucket, paths) =>
      bucket === 'captions'
        ? Promise.reject(new Error('storage.remove: a path with a name in it'))
        : remove(bucket, paths);
    // Batch 1: the stuck file and 99 others; batch 2 the next 100; batch 3 the last one and the
    // stuck file again at the back of the line, which this run has tried already.
    const first = await run(deps, { max_batches: 3 });
    assert.deepEqual(first.body, {
      data: { removed: BATCH * 2, failed: 1, more: true, uploads: NONE },
    });
    assert.deepEqual(fake.waiting, [stuck], 'the refused file stays queued');
    assert.deepEqual(logged, [
      {
        event: 'storage-cleanup.remove_failed',
        data: { name: 'Error', where: 'storage.remove', bucket: 'captions' },
      },
    ]);
    assert.doesNotMatch(JSON.stringify(logged), /name in it/);

    // The next run lists every other file before the refused one.
    fake.waiting = [stuck, ...files(BATCH)];
    const second = await run(deps, { max_batches: 1 });
    assert.deepEqual(second.body, {
      data: { removed: BATCH, failed: 0, more: true, uploads: NONE },
    });
    assert.deepEqual(fake.waiting, [stuck]);
  },
);

Deno.test('storage-cleanup: during a Storage outage each file is tried once per run', async () => {
  const { fake, deps, errors } = setup(files(120));
  let calls = 0;
  fake.remove = () => {
    calls++;
    return Promise.reject(new Error('storage.remove: unavailable'));
  };
  const res = await run(deps, {});
  assert.deepEqual(res.body, { data: { removed: 0, failed: 120, more: true, uploads: NONE } });
  assert.equal(calls, 2, 'one call per batch of new files, then the run ends');
  assert.equal(errors.length, 2);
  assert.equal(fake.waiting.length, 120, 'nothing is lost');
});

Deno.test('storage-cleanup: settles a replacement upload nobody finished (E-13)', async () => {
  const { deps } = setup([]);
  const video = setupVideo();
  const audits: string[] = [];
  const started = '2026-12-20T06:00:00.000Z';
  const row = video.store.rows.get(LEARN.lesson1)!;
  video.store.rows.set(LEARN.lesson1, {
    ...row,
    next_upload_id: 'upload9',
    next_status: 'uploading',
    upload_started_at: started,
  });
  video.mux.uploadStates.set('upload9', { status: 'timed_out', assetId: null });
  const withVideo: CleanupDeps = {
    ...deps,
    video: video.deps,
    store: { audit: (e) => (audits.push(e.action), Promise.resolve()) },
    now: () => new Date('2026-12-20T08:00:00Z'),
  };
  const res = await run(withVideo, {});
  assert.deepEqual(res.body, {
    data: { removed: 0, failed: 0, more: false, uploads: { adopted: 0, cleared: 1, finished: 0 } },
  });
  assert.equal(video.store.rows.get(LEARN.lesson1)?.next_status, null);
  assert.equal(video.store.rows.get(LEARN.lesson1)?.mux_asset_id, 'asset1');
  assert.deepEqual(audits, ['video.upload_abandoned']);
});
