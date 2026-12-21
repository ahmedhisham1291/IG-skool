// E-13: an upload nobody finished is settled with Mux once its link's life has passed. An upload
// that did arrive is adopted (never thrown away, however late the webhook), a dead one is cleared
// and the current video stays as it was; a second run changes nothing.
import assert from 'node:assert/strict';
import { handleEvent } from '../mux-webhook/events.ts';
import { MockMuxClient, MuxApiError, UPLOAD_NOT_FOUND, type UploadState } from './mux.ts';
import type { AuditEntry } from './ports.ts';
import { LEARN } from './testing/fake_learning.ts';
import { NEW_LESSON, setupVideo, type VideoEnv } from './testing/fake_video.ts';
import {
  settleWaitingUploads,
  UPLOAD_ABANDONED,
  UPLOAD_SWEEP_BUDGET_MS,
  VIDEO_UPLOAD_SWEEP_AFTER_S,
} from './video_leftovers.ts';
import { lessonPassthrough, type VideoRecord } from './video_ports.ts';
import { startUpload, type UploadCtx } from './video_uploads.ts';

const T0 = new Date('2026-12-20T08:00:00Z');
const MIN = 60_000;

interface World {
  video: VideoEnv;
  now: () => number;
  ctx: UploadCtx;
  audits: AuditEntry[];
  errors: string[];
  at: (ms: number) => void;
  row: (lessonId?: string) => VideoRecord;
  sweep: () => Promise<{ adopted: number; cleared: number; finished: number }>;
}

function world(mux?: MockMuxClient): World {
  const video = setupVideo();
  if (mux) (Object.assign(video, { mux }), (video.deps.mux = mux));
  const audits: AuditEntry[] = [];
  const errors: string[] = [];
  let now = T0.getTime();
  const ctx: UploadCtx = {
    store: { audit: (e) => (audits.push(e), Promise.resolve()) },
    log: { error: (event) => void errors.push(event) },
    now: () => new Date(now),
    actorId: null,
    name: 'storage-cleanup',
  };
  return {
    video,
    ctx,
    now: () => now,
    audits,
    errors,
    at: (ms) => (now = T0.getTime() + ms),
    row: (lessonId = LEARN.lesson1) => structuredClone(video.store.rows.get(lessonId)!),
    sweep: () => settleWaitingUploads(ctx, video.deps),
  };
}

/** A replacement of LEARN.lesson1's ready video, started at T0 and never sent. */
async function replacement(w: World): Promise<string> {
  const started = await startUpload(w.ctx, w.video.deps, LEARN.lesson1);
  assert.equal(started.replacing, true);
  return started.upload_id;
}

const CURRENT = [
  'mux_upload_id',
  'mux_asset_id',
  'mux_playback_id',
  'duration_s',
  'status',
] as const;
const current = (r: VideoRecord) => CURRENT.map((k) => r[k]).concat(JSON.stringify(r.text_tracks));

const late = (w: World) => w.at((VIDEO_UPLOAD_SWEEP_AFTER_S + 60) * 1000);

Deno.test("waits an upload link's life and a margin before asking Mux", async () => {
  assert.ok(VIDEO_UPLOAD_SWEEP_AFTER_S > 3600);
  const w = world();
  const upload = await replacement(w);
  assert.equal(w.row().upload_started_at, T0.toISOString());
  w.video.mux.uploadStates.set(upload, { status: 'timed_out', assetId: null });
  for (const after of [30 * MIN, 61 * MIN]) {
    w.at(after);
    const before = w.row();
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
    assert.deepEqual(w.row(), before);
  }
  assert.equal(w.row().next_status, 'uploading');
});

Deno.test(
  'a replacement that arrived is adopted, and its late ready event swaps it in',
  async () => {
    const w = world();
    const upload = await replacement(w);
    w.video.mux.uploadStates.set(upload, { status: 'asset_created', assetId: 'asset9' });
    late(w);
    const before = w.row();
    assert.deepEqual(await w.sweep(), { adopted: 1, cleared: 0, finished: 0 });
    const after = w.row();
    assert.equal(after.next_upload_id, upload);
    assert.equal(after.next_asset_id, 'asset9');
    assert.equal(after.next_status, 'uploading');
    assert.deepEqual(current(after), current(before));
    assert.deepEqual(w.video.mux.cancelledUploads, []);
    assert.deepEqual(w.video.mux.deletedAssets, []);

    // Mux retries the ready event for a day: the adopted asset goes live, the old one goes.
    const res = await handleEvent(
      { video: w.video.deps, now: w.ctx.now, log: w.ctx.log },
      'video.asset.ready',
      {
        id: 'asset9',
        upload_id: upload,
        passthrough: lessonPassthrough(LEARN.lesson1),
        duration: 12,
        playback_ids: [{ id: 'play9', policy: 'signed' }],
      },
    );
    assert.equal(res.action, 'replaced');
    assert.equal(w.row().mux_asset_id, 'asset9');
    assert.deepEqual(w.video.mux.deletedAssets, ['asset1']);
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  },
);

for (const status of ['timed_out', 'errored', 'cancelled']) {
  Deno.test(`a ${status} replacement is cleared and the current video is untouched`, async () => {
    const w = world();
    const upload = await replacement(w);
    w.video.mux.uploadStates.set(upload, { status, assetId: null });
    late(w);
    const before = w.row();
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 1, finished: 0 });
    const after = w.row();
    assert.equal(after.next_upload_id, null);
    assert.equal(after.next_asset_id, null);
    assert.equal(after.next_status, null);
    assert.equal(after.next_error_message, null);
    assert.deepEqual(current(after), current(before));
    assert.equal(after.tracks_version, before.tracks_version);
    assert.deepEqual(w.video.mux.cancelledUploads, []);
    assert.equal(w.audits.at(-1)?.action, 'video.upload_abandoned');
    assert.deepEqual(w.audits.at(-1)?.data, {
      upload_id: upload,
      mux_status: status,
      replacing: true,
    });

    const settled = w.row();
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
    assert.deepEqual(w.row(), settled);
  });
}

Deno.test(
  "an upload Mux still waits for after the link's life is cancelled, then cleared",
  async () => {
    const w = world();
    const upload = await replacement(w);
    late(w);
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 1, finished: 0 });
    assert.deepEqual(w.video.mux.cancelledUploads, [upload]);
    assert.equal(w.row().next_status, null);
    assert.equal(w.audits.at(-1)?.data?.mux_status, 'cancelled');
  },
);

/** Mux says `waiting`, and the file lands before the cancel: the cancel is refused. */
class LandsMeanwhile extends MockMuxClient {
  override uploadState(uploadId: string): Promise<UploadState> {
    const state = super.uploadState(uploadId);
    this.uploadStates.set(uploadId, { status: 'asset_created', assetId: 'asset7' });
    return state;
  }
}

Deno.test(
  'an upload that lands while it is being cancelled is kept, and adopted next run',
  async () => {
    const w = world(new LandsMeanwhile());
    await replacement(w);
    late(w);
    const before = w.row();
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
    assert.deepEqual(w.row(), before);
    assert.deepEqual(w.errors, ['storage-cleanup.upload_settle_failed']);
    assert.deepEqual(await w.sweep(), { adopted: 1, cleared: 0, finished: 0 });
    assert.equal(w.row().next_asset_id, 'asset7');
  },
);

Deno.test('an asset the webhook recorded meanwhile is never cleared', async () => {
  const w = world();
  const upload = await replacement(w);
  w.video.mux.uploadStates.set(upload, { status: 'errored', assetId: null });
  late(w);
  w.video.store.beforeUpdate = async () => {
    await w.video.store.updateVideo(
      LEARN.lesson1,
      { next_upload_id: upload },
      { next_asset_id: 'asset8' },
    );
  };
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.equal(w.row().next_asset_id, 'asset8');
  assert.equal(w.row().next_upload_id, upload);
});

Deno.test(
  'a first upload nobody sent is recorded as failed; one that arrived is adopted',
  async () => {
    const w = world();
    const first = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
    assert.equal(first.replacing, false);
    late(w);
    w.video.mux.uploadStates.set(first.upload_id, { status: 'timed_out', assetId: null });
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 1, finished: 0 });
    const failed = w.row(NEW_LESSON);
    assert.equal(failed.status, 'errored');
    assert.equal(failed.error_message, UPLOAD_ABANDONED);
    assert.equal(failed.mux_upload_id, first.upload_id);
    assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });

    const again = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
    w.at((2 * VIDEO_UPLOAD_SWEEP_AFTER_S + 120) * 1000);
    w.video.mux.uploadStates.set(again.upload_id, { status: 'asset_created', assetId: 'asset5' });
    assert.deepEqual(await w.sweep(), { adopted: 1, cleared: 0, finished: 0 });
    assert.equal(w.row(NEW_LESSON).mux_asset_id, 'asset5');
    assert.equal(w.row(NEW_LESSON).status, 'uploading');
  },
);

Deno.test('while Mux is down nothing changes, and without Mux nothing is asked', async () => {
  const w = world();
  await replacement(w);
  late(w);
  const before = w.row();
  w.video.mux.failing = true;
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.deepEqual(w.row(), before);
  assert.deepEqual(w.errors, ['storage-cleanup.upload_settle_failed']);
  w.video.mux.failing = false;
  assert.deepEqual(await settleWaitingUploads(w.ctx, { videos: w.video.deps.videos, mux: null }), {
    adopted: 0,
    cleared: 0,
    finished: 0,
  });
  assert.deepEqual(w.row(), before);
});

Deno.test('an upload Mux does not know is settled as dead: a replacement is cleared', async () => {
  const w = world();
  const upload = await replacement(w);
  w.video.mux.forgottenUploads.add(upload);
  late(w);
  const before = w.row();
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 1, finished: 0 });
  const after = w.row();
  assert.equal(after.next_upload_id, null);
  assert.equal(after.next_status, null);
  assert.deepEqual(current(after), current(before));
  assert.deepEqual(w.errors, []);
  assert.deepEqual(w.audits.at(-1)?.data, {
    upload_id: upload,
    mux_status: UPLOAD_NOT_FOUND,
    replacing: true,
  });
  const asked = w.video.mux.askedUploads.length;
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.equal(w.video.mux.askedUploads.length, asked, 'a second run asks nothing more');
});

Deno.test('an upload Mux does not know is settled as dead: a first upload fails', async () => {
  const w = world();
  const first = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
  w.video.mux.forgottenUploads.add(first.upload_id);
  late(w);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 1, finished: 0 });
  assert.equal(w.row(NEW_LESSON).status, 'errored');
  assert.equal(w.row(NEW_LESSON).error_message, UPLOAD_ABANDONED);
  assert.equal(w.audits.at(-1)?.data?.mux_status, UPLOAD_NOT_FOUND);
  assert.equal(w.audits.at(-1)?.data?.replacing, false);
  const asked = w.video.mux.askedUploads.length;
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.equal(w.video.mux.askedUploads.length, asked, 'a second run asks nothing more');
});

/** Mux answers a server error for every upload. */
class ServerError extends MockMuxClient {
  override uploadState(): Promise<UploadState> {
    return Promise.reject(new MuxApiError(502, 'get upload'));
  }
}

Deno.test('a server error from Mux keeps the row for the next run', async () => {
  const w = world(new ServerError());
  await replacement(w);
  late(w);
  const before = w.row();
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.deepEqual(w.row(), before);
  assert.deepEqual(w.errors, ['storage-cleanup.upload_settle_failed']);
});

/** The editor starts a new upload on the same row while the sweep still holds the old one. */
function editorStartsAgain(w: World, lessonId: string): () => string {
  let fresh = '';
  w.video.store.beforeUpdate = async () => {
    fresh = (await startUpload(w.ctx, w.video.deps, lessonId)).upload_id;
  };
  return () => fresh;
}

const newUpload = (r: VideoRecord) => [
  r.mux_upload_id,
  r.mux_asset_id,
  r.status,
  r.error_message,
  r.next_upload_id,
  r.next_asset_id,
  r.next_status,
  r.upload_started_at,
];

Deno.test('a second replacement started during the sweep is left alone', async () => {
  const w = world();
  const upload = await replacement(w);
  w.video.mux.uploadStates.set(upload, { status: 'timed_out', assetId: null });
  late(w);
  const fresh = editorStartsAgain(w, LEARN.lesson1);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  const after = w.row();
  assert.notEqual(fresh(), upload);
  assert.equal(after.next_upload_id, fresh());
  assert.equal(after.next_status, 'uploading');
  assert.equal(after.next_asset_id, null);
  assert.equal(after.upload_started_at, new Date(w.now()).toISOString());
  assert.deepEqual(
    w.audits.map((a) => a.action),
    ['video.upload_created', 'video.upload_created'],
    'nothing is settled or audited for the new upload',
  );
  const settled = newUpload(after);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  assert.deepEqual(newUpload(w.row()), settled);
});

Deno.test('a first upload started over during the sweep is left alone', async () => {
  const w = world();
  const first = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
  w.video.mux.uploadStates.set(first.upload_id, { status: 'timed_out', assetId: null });
  late(w);
  const fresh = editorStartsAgain(w, NEW_LESSON);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 0, finished: 0 });
  const after = w.row(NEW_LESSON);
  assert.notEqual(fresh(), first.upload_id);
  assert.equal(after.mux_upload_id, fresh());
  assert.equal(after.status, 'uploading');
  assert.equal(after.error_message, null);
  assert.equal(after.mux_asset_id, null);
  assert.equal(after.upload_started_at, new Date(w.now()).toISOString());
  assert.deepEqual(
    w.audits.map((a) => a.action),
    ['video.upload_created', 'video.upload_created'],
    'nothing is settled or audited for the new upload',
  );
});

/** Each question to Mux takes 20 seconds. */
class Slow extends MockMuxClient {
  tick: () => void = () => {};
  override uploadState(uploadId: string): Promise<UploadState> {
    this.tick();
    return super.uploadState(uploadId);
  }
}

Deno.test('a run stops taking rows once its time budget is used; the rest wait', async () => {
  const mux = new Slow();
  const w = world(mux);
  for (let i = 0; i < 4; i++) {
    const lesson_id = `lesson-slow-${i}`;
    w.video.store.rows.set(lesson_id, {
      ...w.row(),
      lesson_id,
      next_upload_id: `gone${i}`,
      next_asset_id: null,
      next_status: 'uploading',
      upload_started_at: new Date(T0.getTime() + i).toISOString(),
    });
  }
  late(w);
  const start = w.now();
  mux.tick = () => w.at(w.now() - T0.getTime() + 20_000);
  const perRun = Math.ceil(UPLOAD_SWEEP_BUDGET_MS / 20_000);
  assert.ok(perRun < 4);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: perRun, finished: 0 });
  assert.ok(w.now() - start < UPLOAD_SWEEP_BUDGET_MS + 30_000);
  assert.deepEqual(await w.sweep(), { adopted: 0, cleared: 4 - perRun, finished: 0 });
  assert.equal(w.video.mux.askedUploads.length, 4, 'each upload asked once');
});
