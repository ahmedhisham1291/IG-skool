// W40: a caption edit (mux-upload-url) and a Mux track event (mux-webhook) that interleave keep
// both changes. The fake store runs the other writer between a writer's read and its write.
import assert from 'node:assert/strict';
import type { TextTrack } from '@ig-skool/shared';
import { call, setup, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { setupVideo, type VideoEnv } from '../_shared/testing/fake_video.ts';
import { changeTracks, TRACK_WRITE_TRIES } from '../_shared/video_tracks.ts';
import { makeSpec } from '../mux-upload-url/logic.ts';
import { handleEvent } from './events.ts';

const track = (id: string, name: string, status: TextTrack['status']): TextTrack => ({
  id,
  language_code: 'en',
  name,
  closed_captions: false,
  status,
  storage_path: null,
});

function withTrack(): VideoEnv {
  const video = setupVideo();
  video.store.rows.get(LEARN.lesson1)!.text_tracks = [track('tr1', 'Arabic', 'preparing')];
  video.store.files.add(`${LEARN.lesson1}/english.vtt`);
  return video;
}

const webhook = (video: VideoEnv, type: string, id: string) =>
  handleEvent(
    { video: video.deps, now: () => new Date(T0), log: { error: () => undefined } },
    type,
    {
      id,
      type: 'text',
    },
  );

function addEnglish(video: VideoEnv) {
  return call(
    makeSpec(() => video.deps),
    setup(),
    'editor:aal2',
    {
      kind: 'captions',
      lesson_id: LEARN.lesson1,
      storage_path: `${LEARN.lesson1}/english.vtt`,
      language_code: 'en',
      name: 'English',
    },
  );
}

const statuses = (video: VideoEnv) =>
  Object.fromEntries(
    video.store.rows.get(LEARN.lesson1)!.text_tracks.map((t) => [t.name, t.status]),
  );

Deno.test(
  "captions race: a track event between a caption edit's read and write is kept",
  async () => {
    const video = withTrack();
    video.store.beforeUpdate = async () => {
      await webhook(video, 'video.asset.track.ready', 'tr1');
    };
    const res = await addEnglish(video);
    assert.equal(res.status, 200);
    assert.deepEqual(statuses(video), { Arabic: 'ready', English: 'preparing' });
    assert.equal(video.store.rows.get(LEARN.lesson1)!.tracks_version, 2);
  },
);

Deno.test(
  "captions race: a caption edit between a track event's read and write is kept",
  async () => {
    const video = withTrack();
    video.store.beforeUpdate = async () => {
      await addEnglish(video);
    };
    const result = await webhook(video, 'video.asset.track.ready', 'tr1');
    assert.equal(result.action, 'track_ready');
    assert.deepEqual(statuses(video), { Arabic: 'ready', English: 'preparing' });
  },
);

Deno.test('captions race: a removal and a deleted event for the same track agree', async () => {
  const video = withTrack();
  video.store.beforeUpdate = async () => {
    await webhook(video, 'video.asset.track.deleted', 'tr1');
  };
  const res = await call(
    makeSpec(() => video.deps),
    setup(),
    'editor:aal2',
    {
      kind: 'remove_captions',
      lesson_id: LEARN.lesson1,
      track_id: 'tr1',
    },
  );
  assert.equal(res.status, 200);
  assert.deepEqual(video.store.rows.get(LEARN.lesson1)!.text_tracks, []);
});

Deno.test(
  'captions race: a replaced video or endless writers end in a conflict, not a lost write',
  async () => {
    const video = withTrack();
    const row = video.store.rows.get(LEARN.lesson1)!;
    video.store.beforeUpdate = () => {
      video.store.rows.set(LEARN.lesson1, { ...row, mux_upload_id: 'upl-new', tracks_version: 5 });
      return Promise.resolve();
    };
    assert.equal(await changeTracks(video.store, row, (t) => t), null, 'the video changed');

    const busy = withTrack();
    let writes = 0;
    const bump = () => {
      writes++;
      const now = busy.store.rows.get(LEARN.lesson1)!;
      busy.store.rows.set(LEARN.lesson1, { ...now, tracks_version: now.tracks_version + 1 });
      busy.store.beforeUpdate = writes < TRACK_WRITE_TRIES ? bump : null;
      return Promise.resolve();
    };
    busy.store.beforeUpdate = bump;
    const first = busy.store.rows.get(LEARN.lesson1)!;
    assert.equal(await changeTracks(busy.store, first, () => []), null);
    assert.equal(busy.store.rows.get(LEARN.lesson1)!.text_tracks.length, 1, 'nothing overwritten');
  },
);
