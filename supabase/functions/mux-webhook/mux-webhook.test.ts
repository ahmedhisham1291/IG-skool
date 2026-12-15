import assert from 'node:assert/strict';
import { hmacSha256Hex } from '../_shared/mux_crypto.ts';
import { T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  NEW_LESSON,
  setupVideo,
  type VideoEnv,
  WEBHOOK_SECRET,
} from '../_shared/testing/fake_video.ts';
import { EMPTY_VIDEO } from '../_shared/video_ports.ts';
import { CHUNK_BYTES, countedStream, streamedPost } from '../_shared/testing/streams.ts';
import { createWebhookHandler } from './logic.ts';
import { MAX_WEBHOOK_BYTES } from './schema.ts';

const T = Math.floor(T0.getTime() / 1000);

interface Sent {
  status: number;
  body: { data?: { handled: boolean; action: string }; error?: { code: string } };
  errors: unknown[];
}

async function deliver(
  video: VideoEnv,
  event: unknown,
  opts: {
    t?: number;
    secret?: string;
    signature?: string | null;
    raw?: string;
    method?: string;
  } = {},
): Promise<Sent> {
  const raw = opts.raw ?? JSON.stringify(event);
  const t = opts.t ?? T;
  const signature =
    opts.signature === undefined
      ? `t=${t},v1=${await hmacSha256Hex(opts.secret ?? WEBHOOK_SECRET, `${t}.${raw}`)}`
      : opts.signature;
  const errors: unknown[] = [];
  const handler = createWebhookHandler(() => ({
    video: video.deps,
    now: () => new Date(T0),
    log: { error: (e, d) => errors.push({ e, d }) },
  }));
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (signature !== null) headers['mux-signature'] = signature;
  const method = opts.method ?? 'POST';
  const res = await handler(
    new Request('http://localhost/mux-webhook', {
      method,
      headers,
      body: method === 'GET' ? undefined : raw,
    }),
  );
  return { status: res.status, body: await res.json(), errors };
}

/** A lesson waiting for its first upload, `upA`. */
function waiting(): VideoEnv {
  const video = setupVideo();
  video.store.rows.set(NEW_LESSON, { lesson_id: NEW_LESSON, ...EMPTY_VIDEO, mux_upload_id: 'upA' });
  return video;
}

const assetCreated = (upload: string, asset: string) => ({
  type: 'video.upload.asset_created',
  data: { id: upload, asset_id: asset, status: 'asset_created' },
});
const assetReady = (asset: string, upload: string, extra: Record<string, unknown> = {}) => ({
  type: 'video.asset.ready',
  object: { type: 'asset', id: asset },
  data: {
    id: asset,
    upload_id: upload,
    status: 'ready',
    duration: 312.4567,
    passthrough: `igskool:lesson:${NEW_LESSON}`,
    playback_ids: [
      { id: 'pubX', policy: 'public' },
      { id: 'sigA', policy: 'signed' },
    ],
    ...extra,
  },
});

Deno.test('mux-webhook: refuses missing, wrong and stale signatures before reading', async () => {
  const video = waiting();
  const event = assetCreated('upA', 'assetA');
  for (const opts of [
    { signature: null },
    { signature: 'garbage' },
    { secret: 'another-secret' },
    { t: T - 301 },
    { t: T + 301 },
  ]) {
    const res = await deliver(video, event, opts);
    assert.equal(res.status, 401, JSON.stringify(opts));
    assert.equal(res.body.error?.code, 'unauthenticated');
  }
  const tampered = await deliver(video, event, {
    signature: `t=${T},v1=${await hmacSha256Hex(WEBHOOK_SECRET, `${T}.${JSON.stringify(event)}`)}`,
    raw: JSON.stringify(assetCreated('upA', 'assetEvil')),
  });
  assert.equal(tampered.status, 401);
  assert.equal(video.store.rows.get(NEW_LESSON)?.mux_asset_id, null, 'nothing was applied');
});

Deno.test('mux-webhook: method, size, JSON and shape are checked; off without Mux', async () => {
  const video = waiting();
  assert.equal(
    (await deliver(video, {}, { method: 'GET', signature: null })).body.error?.code,
    'bad_request',
  );
  const huge = await deliver(video, { type: 'x', data: { pad: 'x'.repeat(300_000) } });
  assert.equal(huge.body.error?.code, 'bad_request');
  assert.equal((await deliver(video, null, { raw: '{oops' })).body.error?.code, 'bad_request');
  assert.equal(
    (await deliver(video, { type: 'video.asset.ready' })).body.error?.code,
    'bad_request',
  );
  const badId = await deliver(video, assetCreated("upA' or 1=1", 'assetA'));
  assert.equal(badId.body.error?.code, 'bad_request');
  const off = await deliver(setupVideo({ mux: false }), assetCreated('upA', 'assetA'));
  assert.equal(off.status, 503);
  assert.equal(off.body.error?.code, 'not_configured');
});

Deno.test(
  'mux-webhook: upload, asset created, then ready with the signed playback id',
  async () => {
    const video = waiting();
    const created = await deliver(video, assetCreated('upA', 'assetA'));
    assert.deepEqual(created.body.data, { handled: true, action: 'asset_created' });
    assert.equal(video.store.rows.get(NEW_LESSON)?.mux_asset_id, 'assetA');
    const ready = await deliver(video, assetReady('assetA', 'upA'));
    assert.deepEqual(ready.body.data, { handled: true, action: 'ready' });
    const row = video.store.rows.get(NEW_LESSON)!;
    assert.equal(row.status, 'ready');
    assert.equal(row.mux_playback_id, 'sigA', 'never the public id');
    assert.equal(row.duration_s, 312.457);
    // Repeated and out-of-order deliveries change nothing.
    await deliver(video, assetReady('assetA', 'upA'));
    await deliver(video, assetCreated('upA', 'assetA'));
    assert.deepEqual(video.store.rows.get(NEW_LESSON), row);
  },
);

Deno.test('mux-webhook: ready can arrive before asset_created', async () => {
  const video = waiting();
  await deliver(video, assetReady('assetA', 'upA'));
  await deliver(video, assetCreated('upA', 'assetA'));
  const row = video.store.rows.get(NEW_LESSON)!;
  assert.equal(row.status, 'ready');
  assert.equal(row.mux_asset_id, 'assetA');
});

Deno.test('mux-webhook: an asset without a signed playback id is an error', async () => {
  const video = waiting();
  await deliver(
    video,
    assetReady('assetA', 'upA', { playback_ids: [{ id: 'p', policy: 'public' }] }),
  );
  const row = video.store.rows.get(NEW_LESSON)!;
  assert.equal(row.status, 'errored');
  assert.equal(row.mux_playback_id, null);
  assert.match(row.error_message ?? '', /signed/);
});

Deno.test('mux-webhook: asset and upload errors are stored for the editor', async () => {
  const video = waiting();
  await deliver(video, {
    type: 'video.asset.errored',
    data: {
      id: 'assetA',
      upload_id: 'upA',
      errors: { type: 'invalid_input', messages: ['Bad file'] },
    },
  });
  assert.equal(video.store.rows.get(NEW_LESSON)?.status, 'errored');
  assert.equal(video.store.rows.get(NEW_LESSON)?.error_message, 'Bad file');

  const other = waiting();
  await deliver(other, { type: 'video.upload.cancelled', data: { id: 'upA' } });
  assert.equal(other.store.rows.get(NEW_LESSON)?.error_message, 'The upload was cancelled.');
});

Deno.test('mux-webhook: a ready replacement is swapped in and the old asset deleted', async () => {
  const video = setupVideo();
  const row = video.store.rows.get(LEARN.lesson1)!;
  row.next_upload_id = 'upB';
  row.next_status = 'uploading';
  row.text_tracks = [
    {
      id: 'tr1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'ready',
      storage_path: null,
    },
  ];
  await deliver(video, assetCreated('upB', 'assetB'));
  assert.equal(video.store.rows.get(LEARN.lesson1)?.next_asset_id, 'assetB');
  assert.equal(
    video.store.rows.get(LEARN.lesson1)?.mux_playback_id,
    'play1',
    'old video still plays',
  );

  const res = await deliver(video, assetReady('assetB', 'upB'));
  assert.deepEqual(res.body.data, { handled: true, action: 'replaced' });
  const after = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(after.mux_upload_id, 'upB');
  assert.equal(after.mux_asset_id, 'assetB');
  assert.equal(after.mux_playback_id, 'sigA');
  assert.equal(after.next_upload_id, null);
  assert.equal(after.next_status, null);
  assert.deepEqual(after.text_tracks, []);
  assert.deepEqual(video.mux.deletedAssets, ['asset1']);
  await deliver(video, assetReady('assetB', 'upB'));
  assert.deepEqual(video.mux.deletedAssets, ['asset1'], 'a repeat deletes nothing more');
});

Deno.test('mux-webhook: a failed replacement leaves the current video playing', async () => {
  const video = setupVideo();
  const row = video.store.rows.get(LEARN.lesson1)!;
  row.next_upload_id = 'upB';
  row.next_status = 'uploading';
  await deliver(video, {
    type: 'video.upload.errored',
    data: { id: 'upB', error: { message: 'Too big' } },
  });
  const after = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(after.status, 'ready');
  assert.equal(after.mux_playback_id, 'play1');
  assert.equal(after.next_status, 'errored');
  assert.equal(after.next_error_message, 'Too big');
});

Deno.test(
  'mux-webhook: an orphan asset of this app is deleted; foreign events ignored',
  async () => {
    const video = setupVideo();
    const orphan = await deliver(
      video,
      assetReady('assetOld', 'upOld', { passthrough: `igskool:lesson:${LEARN.lesson1}` }),
    );
    assert.deepEqual(orphan.body.data, { handled: true, action: 'orphan_deleted' });
    assert.deepEqual(video.mux.deletedAssets, ['assetOld']);
    const foreign = await deliver(
      video,
      assetReady('assetZ', 'upZ', { passthrough: 'someone-else' }),
    );
    assert.deepEqual(foreign.body.data, { handled: false, action: 'unknown_asset' });
    const other = await deliver(video, { type: 'video.live_stream.idle', data: { id: 'ls1' } });
    assert.deepEqual(other.body.data, { handled: false, action: 'ignored' });
    assert.deepEqual(video.mux.deletedAssets, ['assetOld']);
  },
);

Deno.test('mux-webhook: a current asset deleted in Mux makes the video unplayable', async () => {
  const video = setupVideo();
  await deliver(video, { type: 'video.asset.deleted', data: { id: 'asset1' } });
  const row = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(row.status, 'errored');
  assert.equal(row.mux_playback_id, null);
  assert.equal(row.mux_asset_id, null);
});

Deno.test('mux-webhook: caption track events update the track status', async () => {
  const video = setupVideo();
  video.store.rows.get(LEARN.lesson1)!.text_tracks = [
    {
      id: 'tr1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'preparing',
      storage_path: null,
    },
    {
      id: 'tr2',
      language_code: 'ar',
      name: 'Arabic',
      closed_captions: false,
      status: 'preparing',
      storage_path: null,
    },
  ];
  await deliver(video, { type: 'video.asset.track.ready', data: { id: 'tr1', type: 'text' } });
  await deliver(video, { type: 'video.asset.track.errored', data: { id: 'tr2', type: 'text' } });
  const statuses = () =>
    video.store.rows.get(LEARN.lesson1)!.text_tracks.map((t) => [t.id, t.status]);
  assert.deepEqual(statuses(), [
    ['tr1', 'ready'],
    ['tr2', 'errored'],
  ]);
  await deliver(video, { type: 'video.asset.track.deleted', data: { id: 'tr2', type: 'text' } });
  assert.deepEqual(statuses(), [['tr1', 'ready']]);
  const unknown = await deliver(video, { type: 'video.asset.track.ready', data: { id: 'trX' } });
  assert.deepEqual(unknown.body.data, { handled: false, action: 'unknown_track' });
});

Deno.test('mux-webhook: a store failure answers 500 so Mux retries, without details', async () => {
  const video = waiting();
  video.store.findByUpload = () => Promise.reject(new Error('db down: secret detail'));
  const res = await deliver(video, assetCreated('upA', 'assetA'));
  assert.equal(res.status, 500);
  assert.equal(res.body.error?.code, 'internal');
  assert.ok(!JSON.stringify(res.body).includes('secret detail'));
});

Deno.test('mux-webhook: a failed delete of an orphan is logged without its message', async () => {
  const video = setupVideo();
  video.mux.deleteAsset = () => Promise.reject(new Error('a recognisable mux phrase'));
  const sent = await deliver(
    video,
    assetReady('assetOld', 'upOld', { passthrough: `igskool:lesson:${LEARN.lesson1}` }),
  );
  assert.deepEqual(sent.body.data, { handled: true, action: 'orphan_deleted' });
  assert.deepEqual(sent.errors, [
    { e: 'mux-webhook.delete_failed', d: { name: 'Error', where: 'unknown' } },
  ]);
});

Deno.test(
  'mux-webhook: an unsigned streamed body over the cap is refused without being read whole',
  async () => {
    const video = waiting();
    const handler = createWebhookHandler(() => ({
      video: video.deps,
      now: () => new Date(T0),
      log: { error: () => undefined },
    }));
    const { body, pulled } = countedStream(MAX_WEBHOOK_BYTES * 8);
    const res = await handler(streamedPost(body));
    assert.equal(res.status, 400);
    assert.ok(pulled() <= MAX_WEBHOOK_BYTES + 2 * CHUNK_BYTES, `pulled ${pulled()} bytes`);
    const odd = countedStream(8);
    const bad = await handler(streamedPost(odd.body, { 'content-length': 'abc' }));
    assert.equal(bad.status, 400);
    assert.equal(odd.pulled(), 0);
  },
);
