// W49: settling caption tracks with Mux. No track stays `preparing` for ever: Mux's state is
// recorded, a lost or stuck track is given again, and after TRACK_MAX_TRIES it is errored with
// a reason.
import assert from 'node:assert/strict';
import type { TextTrack } from '@ig-skool/shared';
import { LEARN } from './testing/fake_learning.ts';
import { setupVideo, type VideoEnv } from './testing/fake_video.ts';
import type { AuditEntry } from './ports.ts';
import {
  settleTracks,
  TRACK_ERRORS,
  TRACK_MAX_TRIES,
  TRACK_TIMEOUT_MS,
} from './video_reconcile.ts';
import { addCaptions, type UploadCtx } from './video_uploads.ts';

const T0 = new Date('2026-12-14T01:00:00Z');
const FILE = `${LEARN.lesson1}/English-1.vtt`;

function world(): {
  video: VideoEnv;
  ctx: UploadCtx;
  audits: AuditEntry[];
  at: (ms: number) => void;
} {
  const video = setupVideo();
  video.store.files.add(FILE);
  const audits: AuditEntry[] = [];
  let now = T0.getTime();
  const ctx: UploadCtx = {
    store: { audit: (e) => (audits.push(e), Promise.resolve()) },
    log: { error: () => undefined },
    now: () => new Date(now),
    actorId: null,
    name: 'test',
  };
  return { video, ctx, audits, at: (ms) => (now = T0.getTime() + ms) };
}

const add = (w: ReturnType<typeof world>) =>
  addCaptions(w.ctx, w.video.deps, {
    lesson_id: LEARN.lesson1,
    storage_path: FILE,
    language_code: 'en',
    name: 'English',
    closed_captions: false,
  });

const stored = (w: ReturnType<typeof world>): TextTrack[] =>
  w.video.store.rows.get(LEARN.lesson1)!.text_tracks;

Deno.test('settleTracks records what Mux says of a preparing track', async () => {
  const w = world();
  const track = await add(w);
  assert.equal(track.tries, 1);
  assert.equal(track.added_at, T0.toISOString());
  w.video.mux.trackStates.set(track.id, 'ready');
  const settled = await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  assert.equal(settled?.tracks[0]?.status, 'ready');
  assert.equal(stored(w)[0]?.status, 'ready');
  assert.equal(w.video.mux.tracks.length, 1, 'not given again');
  assert.equal(w.audits.at(-1)?.action, 'video.captions_settled');
});

Deno.test('settleTracks leaves a track Mux is still preparing in time', async () => {
  const w = world();
  await add(w);
  w.at(TRACK_TIMEOUT_MS - 1);
  const before = w.video.store.rows.get(LEARN.lesson1)!.tracks_version;
  await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  assert.equal(stored(w)[0]?.status, 'preparing');
  assert.equal(w.video.store.rows.get(LEARN.lesson1)!.tracks_version, before, 'nothing written');
});

Deno.test('settleTracks gives a lost track to Mux again', async () => {
  const w = world();
  const first = await add(w);
  w.video.mux.lostTracks.add(first.id);
  const settled = await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  const track = settled!.tracks[0]!;
  assert.notEqual(track.id, first.id);
  assert.equal(track.status, 'preparing');
  assert.equal(track.tries, 2);
  assert.equal(w.video.mux.tracks.at(-1)?.url.includes(FILE), true, 'a fresh signed link');
});

Deno.test(
  'settleTracks retries a timed-out track, then records it errored with a reason',
  async () => {
    const w = world();
    await add(w);
    for (let i = 1; i < TRACK_MAX_TRIES; i++) {
      w.at(i * TRACK_TIMEOUT_MS + i);
      await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
      assert.equal(stored(w)[0]?.status, 'preparing');
      assert.equal(stored(w)[0]?.tries, i + 1);
    }
    w.at(TRACK_MAX_TRIES * TRACK_TIMEOUT_MS + TRACK_MAX_TRIES);
    await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
    assert.equal(stored(w)[0]?.status, 'errored');
    assert.equal(stored(w)[0]?.error_message, TRACK_ERRORS.timedOut);
    assert.equal(w.video.mux.deletedTracks.length, TRACK_MAX_TRIES, 'each stuck track removed');
    const calls = w.video.mux.tracks.length;
    await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
    assert.equal(w.video.mux.tracks.length, calls, 'an errored track with no tries left stays');
  },
);

Deno.test('settleTracks retries a track Mux errored and keeps the reason at the end', async () => {
  const w = world();
  const first = await add(w);
  w.video.mux.trackStates.set(first.id, 'errored');
  await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  const second = stored(w)[0]!;
  assert.equal(second.tries, 2);
  assert.equal(second.error_message, undefined);
  w.video.mux.trackStates.set(second.id, 'errored');
  await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  const third = stored(w)[0]!;
  w.video.mux.trackStates.set(third.id, 'errored');
  await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  assert.equal(stored(w)[0]?.status, 'errored');
  assert.equal(stored(w)[0]?.error_message, TRACK_ERRORS.rejected);
});

Deno.test('settleTracks records errored when the caption file is gone', async () => {
  const w = world();
  const first = await add(w);
  w.video.store.files.delete(FILE);
  w.video.mux.lostTracks.add(first.id);
  await settleTracks(w.ctx, w.video.deps, LEARN.lesson1);
  assert.equal(stored(w)[0]?.status, 'errored');
  assert.equal(stored(w)[0]?.error_message, TRACK_ERRORS.noFile);
});

Deno.test('settleTracks removes the tracks of one language and keeps the others', async () => {
  const w = world();
  await add(w);
  w.video.store.files.add(`${LEARN.lesson1}/Arabic-1.vtt`);
  const arabic = await addCaptions(w.ctx, w.video.deps, {
    lesson_id: LEARN.lesson1,
    storage_path: `${LEARN.lesson1}/Arabic-1.vtt`,
    language_code: 'ar',
    name: 'Arabic',
    closed_captions: false,
  });
  w.video.mux.trackStates.set(arabic.id, 'ready');
  const settled = await settleTracks(w.ctx, w.video.deps, LEARN.lesson1, { removeLanguage: 'en' });
  assert.deepEqual(
    settled?.removed.map((t) => t.name),
    ['English'],
  );
  assert.deepEqual(
    stored(w).map((t) => [t.name, t.status]),
    [['Arabic', 'ready']],
  );
});

Deno.test('settleTracks waits while the video is not ready, and refuses without Mux', async () => {
  const w = world();
  w.video.store.rows.get(LEARN.lesson1)!.status = 'uploading';
  assert.equal(await settleTracks(w.ctx, w.video.deps, LEARN.lesson1), null);
  const off = setupVideo({ mux: false });
  await assert.rejects(settleTracks(w.ctx, off.deps, LEARN.lesson1), { code: 'not_configured' });
});

Deno.test(
  'addCaptions under a taken name keeps the stored list as Mux has it when the add fails',
  async () => {
    const w = world();
    const old = await add(w);
    w.video.mux.trackStates.set(old.id, 'ready');
    w.video.mux.failingTrackCreate = true;
    await assert.rejects(add(w));
    const held = await w.video.mux.textTracks('asset1');
    assert.deepEqual(
      stored(w).map((t) => t.id),
      [...held.keys()],
    );
    assert.deepEqual(stored(w), []);
  },
);
