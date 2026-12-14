// W49: the caption track of a video made by the publishing pipeline (content-publish's upload)
// reaches its final state through Mux's track events, and an errored track says why.
import assert from 'node:assert/strict';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { setupVideo, type VideoEnv } from '../_shared/testing/fake_video.ts';
import { TRACK_ERRORS } from '../_shared/video_reconcile.ts';
import { addCaptions, startUpload, type UploadCtx } from '../_shared/video_uploads.ts';
import { handleEvent } from './events.ts';

const T0 = new Date('2026-12-14T01:00:00Z');
const FILE = `${LEARN.lesson1}/English-1797210112461.vtt`;

const ctx: UploadCtx = {
  store: { audit: () => Promise.resolve() },
  log: { error: () => undefined },
  now: () => T0,
  actorId: null,
  name: 'content-publish',
};

const event = (video: VideoEnv, type: string, data: Record<string, unknown>) =>
  handleEvent({ video: video.deps, now: () => T0, log: { error: () => undefined } }, type, data);

/** A lesson whose ready video was replaced by a pipeline upload, then given English captions. */
async function pipelineVideoWithTrack(): Promise<{ video: VideoEnv; trackId: string }> {
  const video = setupVideo();
  video.store.files.add(FILE);
  const up = await startUpload(ctx, video.deps, LEARN.lesson1);
  assert.equal(up.replacing, true);
  await event(video, 'video.upload.asset_created', { id: up.upload_id, asset_id: 'assetNew1' });
  const swapped = await event(video, 'video.asset.ready', {
    id: 'assetNew1',
    upload_id: up.upload_id,
    duration: 245.3,
    playback_ids: [{ id: 'playNew1', policy: 'signed' }],
  });
  assert.equal(swapped.action, 'replaced');
  const track = await addCaptions(ctx, video.deps, {
    lesson_id: LEARN.lesson1,
    storage_path: FILE,
    language_code: 'en',
    name: 'English',
    closed_captions: false,
  });
  return { video, trackId: track.id };
}

Deno.test('mux-webhook: the track of a pipeline-made video reaches ready', async () => {
  const { video, trackId } = await pipelineVideoWithTrack();
  const result = await event(video, 'video.asset.track.ready', {
    id: trackId,
    type: 'text',
    status: 'ready',
    asset_id: 'assetNew1',
  });
  assert.deepEqual(result, { handled: true, action: 'track_ready' });
  const row = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(row.status, 'ready');
  assert.equal(row.duration_s, 245.3);
  assert.deepEqual(
    row.text_tracks.map((t) => [t.id, t.status]),
    [[trackId, 'ready']],
  );
});

Deno.test('mux-webhook: an errored track is recorded with a reason', async () => {
  const { video, trackId } = await pipelineVideoWithTrack();
  const result = await event(video, 'video.asset.track.errored', { id: trackId, type: 'text' });
  assert.deepEqual(result, { handled: true, action: 'track_errored' });
  const track = video.store.rows.get(LEARN.lesson1)!.text_tracks[0]!;
  assert.equal(track.status, 'errored');
  assert.equal(track.error_message, TRACK_ERRORS.rejected);
});

const trackStates = (video: VideoEnv) =>
  video.store.rows.get(LEARN.lesson1)!.text_tracks.map((t) => t.status);

Deno.test('mux-webhook: a late created event keeps a ready track ready', async () => {
  const { video, trackId } = await pipelineVideoWithTrack();
  const data = { id: trackId, type: 'text', asset_id: 'assetNew1' };
  await event(video, 'video.asset.track.ready', { ...data, status: 'ready' });
  await event(video, 'video.asset.track.created', { ...data, status: 'preparing' });
  assert.deepEqual(trackStates(video), ['ready']);
  await event(video, 'video.asset.track.created', data);
  assert.deepEqual(trackStates(video), ['ready']);
});

Deno.test('mux-webhook: a late created event keeps an errored track errored', async () => {
  const { video, trackId } = await pipelineVideoWithTrack();
  const data = { id: trackId, type: 'text', asset_id: 'assetNew1' };
  await event(video, 'video.asset.track.errored', data);
  await event(video, 'video.asset.track.created', { ...data, status: 'preparing' });
  const track = video.store.rows.get(LEARN.lesson1)!.text_tracks[0]!;
  assert.equal(track.status, 'errored');
  assert.equal(track.error_message, TRACK_ERRORS.rejected);
});

Deno.test('mux-webhook: created, then ready, in the usual order', async () => {
  const { video, trackId } = await pipelineVideoWithTrack();
  const data = { id: trackId, type: 'text', asset_id: 'assetNew1' };
  await event(video, 'video.asset.track.created', { ...data, status: 'preparing' });
  assert.deepEqual(trackStates(video), ['preparing']);
  await event(video, 'video.asset.track.ready', { ...data, status: 'ready' });
  assert.deepEqual(trackStates(video), ['ready']);
  await event(video, 'video.asset.track.deleted', data);
  assert.deepEqual(trackStates(video), []);
});
