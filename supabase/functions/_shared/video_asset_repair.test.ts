// An upload whose asset is known but whose `video.asset.ready` never arrived (no webhook was
// listening) is finished by the sweep of storage-cleanup: it asks Mux for the asset and applies
// the webhook's own transition. The row ends exactly as the event would have left it; an asset
// still preparing is left alone; a second run changes nothing.
import assert from 'node:assert/strict';
import { handleEvent } from '../mux-webhook/events.ts';
import type { AssetState } from './mux_asset.ts';
import type { AuditEntry } from './ports.ts';
import { LEARN } from './testing/fake_learning.ts';
import { NEW_LESSON, setupVideo, type VideoEnv } from './testing/fake_video.ts';
import { settleWaitingUploads, VIDEO_UPLOAD_SWEEP_AFTER_S } from './video_leftovers.ts';
import { lessonPassthrough, type VideoRecord } from './video_ports.ts';
import { startUpload, type UploadCtx } from './video_uploads.ts';

const T0 = new Date('2026-12-21T08:00:00Z');
const NONE = { adopted: 0, cleared: 0, finished: 0 };

interface World {
  video: VideoEnv;
  ctx: UploadCtx;
  audits: AuditEntry[];
  errors: string[];
  at: (s: number) => void;
  row: (lessonId: string) => VideoRecord;
  sweep: () => ReturnType<typeof settleWaitingUploads>;
  event: (type: string, data: unknown) => Promise<{ handled: boolean; action: string }>;
}

function world(): World {
  const video = setupVideo();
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
    audits,
    errors,
    at: (s) => (now = T0.getTime() + s * 1000),
    row: (lessonId) => structuredClone(video.store.rows.get(lessonId)!),
    sweep: () => settleWaitingUploads(ctx, video.deps),
    event: (type, data) =>
      handleEvent({ video: video.deps, now: ctx.now, log: ctx.log }, type, data),
  };
}

const LATE = VIDEO_UPLOAD_SWEEP_AFTER_S + 60;

/** A first upload of NEW_LESSON that arrived while no webhook listened, adopted by a first run. */
async function adoptedFirst(w: World, assetId: string): Promise<string> {
  const { upload_id } = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
  w.video.mux.uploadStates.set(upload_id, { status: 'asset_created', assetId });
  w.at(LATE);
  assert.deepEqual(await w.sweep(), { ...NONE, adopted: 1 });
  const row = w.row(NEW_LESSON);
  assert.deepEqual(
    [row.status, row.mux_asset_id, row.mux_playback_id],
    ['uploading', assetId, null],
  );
  return upload_id;
}

function readyAsset(id: string, uploadId: string, lessonId: string): AssetState {
  return {
    id,
    status: 'ready',
    upload_id: uploadId,
    passthrough: lessonPassthrough(lessonId),
    duration: 301.2345,
    playback_ids: [{ id: `play${id}`, policy: 'signed' }],
  };
}

Deno.test('an adopted asset still preparing is asked about and left as it is', async () => {
  const w = world();
  await adoptedFirst(w, 'assetA');
  const before = w.row(NEW_LESSON);
  w.at(LATE + 600);
  assert.deepEqual(await w.sweep(), NONE);
  assert.deepEqual(w.row(NEW_LESSON), before);
  assert.deepEqual(w.video.mux.askedAssets, ['assetA']);
  assert.equal(w.audits.length, 2, 'the upload link and the adoption only');
});

Deno.test('an adopted asset that is ready becomes the video, exactly as its event', async () => {
  const w = world();
  const upload = await adoptedFirst(w, 'assetA');
  const asset = readyAsset('assetA', upload, NEW_LESSON);
  w.video.mux.assetStates.set('assetA', asset);
  w.at(LATE + 600);
  assert.deepEqual(await w.sweep(), { ...NONE, finished: 1 });
  const row = w.row(NEW_LESSON);
  assert.equal(row.status, 'ready');
  assert.equal(row.mux_playback_id, 'playassetA');
  assert.equal(row.mux_asset_id, 'assetA');
  assert.equal(row.duration_s, 301.235);
  assert.equal(row.error_message, null);
  assert.deepEqual(w.audits.at(-1), {
    actor_id: null,
    action: 'video.asset_settled',
    entity: 'lesson',
    entity_id: NEW_LESSON,
    data: { asset_id: 'assetA', mux_status: 'ready', outcome: 'ready', replacing: false },
  });

  // The same upload in a second world, finished by Mux's event: the two rows are equal.
  const twin = world();
  assert.equal(await adoptedFirst(twin, 'assetA'), upload);
  const { status: _status, ...eventData } = asset;
  assert.equal((await twin.event('video.asset.ready', eventData)).action, 'ready');
  assert.deepEqual(row, twin.row(NEW_LESSON));

  // A second run, and the event arriving late after all, change nothing.
  const audits = w.audits.length;
  assert.deepEqual(await w.sweep(), NONE);
  assert.equal((await w.event('video.asset.ready', eventData)).action, 'ready');
  assert.deepEqual(w.row(NEW_LESSON), row);
  assert.equal(w.audits.length, audits);
  assert.deepEqual(w.video.mux.askedAssets, ['assetA'], 'a ready video is not asked about again');
  assert.deepEqual(w.errors, []);
});

Deno.test('a ready asset is not asked about before the margin has passed', async () => {
  const w = world();
  const { upload_id } = await startUpload(w.ctx, w.video.deps, NEW_LESSON);
  assert.equal(
    (await w.event('video.upload.asset_created', { id: upload_id, asset_id: 'assetA' })).handled,
    true,
  );
  w.video.mux.assetStates.set('assetA', readyAsset('assetA', upload_id, NEW_LESSON));
  w.at(VIDEO_UPLOAD_SWEEP_AFTER_S - 60);
  assert.deepEqual(await w.sweep(), NONE);
  assert.deepEqual(w.video.mux.askedAssets, []);
  assert.equal(w.row(NEW_LESSON).status, 'uploading');
});

Deno.test(
  'an adopted asset Mux could not process is recorded as failed, as its event',
  async () => {
    const w = world();
    const upload = await adoptedFirst(w, 'assetA');
    w.video.mux.assetStates.set('assetA', {
      id: 'assetA',
      status: 'errored',
      upload_id: upload,
      errors: { messages: ['The input file is not a video.'] },
    });
    w.at(LATE + 600);
    assert.deepEqual(await w.sweep(), { ...NONE, finished: 1 });
    const row = w.row(NEW_LESSON);
    assert.equal(row.status, 'errored');
    assert.equal(row.error_message, 'The input file is not a video.');
    assert.equal(row.mux_playback_id, null);
    assert.equal(w.audits.at(-1)?.data?.outcome, 'errored');

    const twin = world();
    await adoptedFirst(twin, 'assetA');
    await twin.event('video.asset.errored', {
      id: 'assetA',
      upload_id: upload,
      errors: { messages: ['The input file is not a video.'] },
    });
    assert.deepEqual(row, twin.row(NEW_LESSON));
    assert.deepEqual(await w.sweep(), NONE);
    assert.deepEqual(w.row(NEW_LESSON), row);
  },
);

Deno.test('a ready asset without a signed playback id is a failure, never a video', async () => {
  const w = world();
  const upload = await adoptedFirst(w, 'assetA');
  w.video.mux.assetStates.set('assetA', {
    ...readyAsset('assetA', upload, NEW_LESSON),
    playback_ids: [{ id: 'open1', policy: 'public' }],
  });
  w.at(LATE + 600);
  assert.deepEqual(await w.sweep(), { ...NONE, finished: 1 });
  assert.equal(w.row(NEW_LESSON).status, 'errored');
  assert.equal(w.row(NEW_LESSON).mux_playback_id, null);
});

Deno.test('an adopted asset Mux no longer knows is recorded as deleted', async () => {
  const w = world();
  await adoptedFirst(w, 'assetA');
  w.video.mux.goneAssets.add('assetA');
  w.at(LATE + 600);
  assert.deepEqual(await w.sweep(), { ...NONE, finished: 1 });
  const row = w.row(NEW_LESSON);
  assert.equal(row.status, 'errored');
  assert.equal(row.mux_asset_id, null);
  assert.equal(w.audits.at(-1)?.data?.mux_status, 'not_found');
  assert.deepEqual(await w.sweep(), NONE);
});

Deno.test(
  'an adopted replacement that is ready is swapped in and the old asset removed',
  async () => {
    const w = world();
    const old = w.row(LEARN.lesson1);
    const { upload_id } = await startUpload(w.ctx, w.video.deps, LEARN.lesson1);
    w.video.mux.uploadStates.set(upload_id, { status: 'asset_created', assetId: 'assetB' });
    w.at(LATE);
    assert.deepEqual(await w.sweep(), { ...NONE, adopted: 1 });
    w.video.mux.assetStates.set('assetB', readyAsset('assetB', upload_id, LEARN.lesson1));
    w.at(LATE + 600);
    assert.deepEqual(await w.sweep(), { ...NONE, finished: 1 });
    const row = w.row(LEARN.lesson1);
    assert.deepEqual(
      [row.status, row.mux_upload_id, row.mux_asset_id, row.mux_playback_id, row.next_status],
      ['ready', upload_id, 'assetB', 'playassetB', null],
    );
    assert.deepEqual(w.video.mux.deletedAssets, [old.mux_asset_id]);
    assert.equal(w.audits.at(-1)?.data?.outcome, 'replaced');
    assert.deepEqual(await w.sweep(), NONE);
  },
);

Deno.test(
  'while Mux is down an adopted asset waits, and only an event name is logged',
  async () => {
    const w = world();
    await adoptedFirst(w, 'assetA');
    const before = w.row(NEW_LESSON);
    w.video.mux.failing = true;
    w.at(LATE + 600);
    assert.deepEqual(await w.sweep(), NONE);
    assert.deepEqual(w.row(NEW_LESSON), before);
    assert.deepEqual(w.errors, ['storage-cleanup.upload_settle_failed']);
  },
);
