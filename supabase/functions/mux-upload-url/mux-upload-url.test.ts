import assert from 'node:assert/strict';
import { muxUploadUrlResponse, UPLOAD_URL_TTL_S } from '@ig-skool/shared';
import { MuxApiError } from '../_shared/mux.ts';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { call, IDS, setup, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { NEW_LESSON, setupVideo, type VideoEnv } from '../_shared/testing/fake_video.ts';
import { CAPTIONS_URL_TTL_S, makeSpec } from './logic.ts';

const EDITOR = 'editor:aal2';

abuseTests({
  spec: makeSpec(() => setupVideo().deps),
  body: { kind: 'video', lesson_id: NEW_LESSON },
  goodToken: EDITOR,
  weakToken: 'editor:aal1',
  wrongRoleTokens: [
    'kid1:session:30000000-0000-4000-8000-000000000001',
    'parent1:aal2',
    'teacher:aal2',
  ],
});

async function send(video: VideoEnv, body: Record<string, unknown>, token = EDITOR) {
  const env = setup();
  const res = await call(
    makeSpec(() => video.deps),
    env,
    token,
    body,
  );
  return { env, res };
}

Deno.test('mux-upload-url: a lesson without video gets an upload and a row', async () => {
  const video = setupVideo();
  const { env, res } = await send(video, { kind: 'video', lesson_id: NEW_LESSON });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const data = muxUploadUrlResponse.parse(res.body.data);
  assert.deepEqual(data, {
    kind: 'video',
    lesson_id: NEW_LESSON,
    upload_id: 'upload1',
    upload_url: 'https://storage.example.com/upload/upload1',
    replacing: false,
    expires_at: new Date(T0.getTime() + UPLOAD_URL_TTL_S * 1000).toISOString(),
  });
  assert.deepEqual(video.mux.uploads[0], {
    id: 'upload1',
    passthrough: `igskool:lesson:${NEW_LESSON}`,
    corsOrigin: 'https://panel.example.com',
    timeoutS: UPLOAD_URL_TTL_S,
  });
  const row = video.store.rows.get(NEW_LESSON);
  assert.equal(row?.status, 'uploading');
  assert.equal(row?.mux_upload_id, 'upload1');
  assert.deepEqual(env.world.auditLog, [
    {
      actor_id: IDS.editor,
      action: 'video.upload_created',
      entity: 'lesson',
      entity_id: NEW_LESSON,
      data: { upload_id: 'upload1', replacing: false },
    },
  ]);
});

Deno.test('mux-upload-url: a ready video keeps playing while its replacement uploads', async () => {
  const video = setupVideo();
  const first = await send(video, { kind: 'video', lesson_id: LEARN.lesson1 }, 'admin:aal2');
  assert.equal(first.res.body.data?.replacing, true);
  let row = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(row.status, 'ready');
  assert.equal(row.mux_playback_id, 'play1');
  assert.equal(row.next_upload_id, 'upload1');
  assert.equal(row.next_status, 'uploading');

  // A second replacement before the first finished: the first upload is cancelled.
  row.next_asset_id = null;
  await send(video, { kind: 'video', lesson_id: LEARN.lesson1 });
  row = video.store.rows.get(LEARN.lesson1)!;
  assert.equal(row.next_upload_id, 'upload2');
  assert.deepEqual(video.mux.cancelledUploads, ['upload1']);
  assert.equal(row.mux_playback_id, 'play1');
});

Deno.test(
  'mux-upload-url: an errored video is replaced at once and its asset deleted',
  async () => {
    const video = setupVideo();
    const row = video.store.rows.get(LEARN.lesson2)!;
    row.status = 'errored';
    row.mux_playback_id = null;
    const { res } = await send(video, { kind: 'video', lesson_id: LEARN.lesson2 });
    assert.equal(res.body.data?.replacing, false);
    const after = video.store.rows.get(LEARN.lesson2)!;
    assert.equal(after.status, 'uploading');
    assert.equal(after.mux_upload_id, 'upload1');
    assert.equal(after.mux_asset_id, null);
    assert.deepEqual(video.mux.deletedAssets, ['asset2']);
  },
);

Deno.test('mux-upload-url: unknown lesson, Mux off and Mux down', async () => {
  const missing = await send(setupVideo(), {
    kind: 'video',
    lesson_id: '50000000-0000-4000-8000-0000000000ff',
  });
  assert.equal(missing.res.body.error?.code, 'not_found');
  const off = await send(setupVideo({ mux: false }), { kind: 'video', lesson_id: NEW_LESSON });
  assert.equal(off.res.body.error?.code, 'not_configured');
  const down = setupVideo();
  down.mux.failing = true;
  const failed = await send(down, { kind: 'video', lesson_id: NEW_LESSON });
  assert.equal(failed.res.status, 500);
  assert.equal(failed.res.body.error?.code, 'internal');
  assert.ok(!JSON.stringify(failed.res.body).includes('Mux'), 'no internal details');
  assert.equal(down.store.rows.has(NEW_LESSON), false);
});

const captions = (path: string, extra: Record<string, unknown> = {}) => ({
  kind: 'captions',
  lesson_id: LEARN.lesson1,
  storage_path: path,
  language_code: 'en',
  name: 'English',
  ...extra,
});

Deno.test(
  'mux-upload-url: captions become a text track through a 10-minute signed URL',
  async () => {
    const video = setupVideo();
    const path = `${LEARN.lesson1}/english-1.vtt`;
    video.store.files.add(path);
    const { res, env } = await send(video, captions(path));
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const track = {
      id: 'track1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'preparing',
      storage_path: path,
      added_at: T0.toISOString(),
      tries: 1,
    };
    assert.deepEqual(res.body.data, { kind: 'captions', lesson_id: LEARN.lesson1, track });
    assert.deepEqual(video.store.signed, [{ path, expiresInS: CAPTIONS_URL_TTL_S }]);
    assert.ok(CAPTIONS_URL_TTL_S <= 600);
    assert.equal(video.mux.tracks[0]?.assetId, 'asset1');
    assert.equal(video.mux.tracks[0]?.url, `https://storage.example.com/sign/captions/${path}?t=x`);
    assert.deepEqual(video.store.rows.get(LEARN.lesson1)?.text_tracks, [track]);
    assert.equal(env.world.auditLog[0]?.action, 'video.captions_added');

    // The same name again replaces the track.
    const again = await send(video, captions(path, { closed_captions: true }));
    assert.equal(again.res.status, 200);
    assert.deepEqual(video.mux.deletedTracks, [{ assetId: 'asset1', trackId: 'track1' }]);
    const tracks = video.store.rows.get(LEARN.lesson1)?.text_tracks ?? [];
    assert.deepEqual(
      tracks.map((t) => [t.id, t.closed_captions]),
      [['track2', true]],
    );
  },
);

Deno.test(
  'mux-upload-url: captions are refused for bad paths, missing files and no video',
  async () => {
    const video = setupVideo();
    const other = await send(video, captions(`${LEARN.lesson2}/english.vtt`));
    assert.equal(other.res.body.error?.code, 'bad_request', 'a file of another lesson');
    for (const path of [`${LEARN.lesson1}/../x.vtt`, `${LEARN.lesson1}/a.srt`, 'english.vtt']) {
      const bad = await send(video, captions(path));
      assert.equal(bad.res.body.error?.code, 'bad_request', path);
    }
    const lang = await send(
      video,
      captions(`${LEARN.lesson1}/a.vtt`, { language_code: 'English' }),
    );
    assert.equal(lang.res.body.error?.code, 'bad_request');
    const missing = await send(video, captions(`${LEARN.lesson1}/a.vtt`));
    assert.equal(missing.res.body.error?.code, 'not_found');
    video.store.rows.get(LEARN.lesson1)!.status = 'uploading';
    video.store.files.add(`${LEARN.lesson1}/a.vtt`);
    const notReady = await send(video, captions(`${LEARN.lesson1}/a.vtt`));
    assert.equal(notReady.res.body.error?.code, 'conflict');
    assert.equal(video.mux.tracks.length, 0);
  },
);

Deno.test('mux-upload-url: remove_captions deletes the track', async () => {
  const video = setupVideo();
  video.store.rows.get(LEARN.lesson1)!.text_tracks = [
    {
      id: 'tr1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'ready',
      storage_path: null,
    },
  ];
  const body = { kind: 'remove_captions', lesson_id: LEARN.lesson1, track_id: 'tr1' };
  const { res } = await send(video, body);
  assert.deepEqual(res.body.data, {
    kind: 'remove_captions',
    lesson_id: LEARN.lesson1,
    track_id: 'tr1',
  });
  assert.deepEqual(video.mux.deletedTracks, [{ assetId: 'asset1', trackId: 'tr1' }]);
  assert.deepEqual(video.store.rows.get(LEARN.lesson1)?.text_tracks, []);
  const again = await send(video, body);
  assert.equal(again.res.body.error?.code, 'not_found', 'a repeated call finds nothing to remove');
});

Deno.test('mux-upload-url: refuses an unknown kind and missing fields', async () => {
  const video = setupVideo();
  for (const body of [
    { kind: 'drm', lesson_id: NEW_LESSON },
    { lesson_id: NEW_LESSON },
    { kind: 'captions', lesson_id: NEW_LESSON },
    { kind: 'remove_captions', lesson_id: NEW_LESSON, track_id: 'a/b' },
  ]) {
    const { res } = await send(video, body);
    assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(body));
  }
  assert.equal(video.mux.uploads.length, 0);
});

Deno.test('mux-upload-url: a failed cleanup is logged without its message', async () => {
  const video = setupVideo();
  const row = video.store.rows.get(LEARN.lesson2)!;
  row.status = 'errored';
  row.mux_playback_id = null;
  video.mux.deleteAsset = () => Promise.reject(new Error('a recognisable mux phrase'));
  const { env, res } = await send(video, { kind: 'video', lesson_id: LEARN.lesson2 });
  assert.equal(res.status, 200);
  assert.deepEqual(env.errors, [
    { event: 'mux-upload-url.cleanup_failed', data: { name: 'Error', where: 'unknown' } },
  ]);
});

Deno.test(
  'mux-upload-url: a refused upload logs the call, the status and a safe type',
  async () => {
    for (const [type, logged] of [
      ['invalid_parameters', { type: 'invalid_parameters' }],
      ['limit reached for parent.name@example.com', {}],
    ] as const) {
      const video = setupVideo();
      video.mux.createUpload = () => Promise.reject(new MuxApiError(400, 'create upload', type));
      const { env, res } = await send(video, { kind: 'video', lesson_id: NEW_LESSON });
      assert.equal(res.status, 500);
      assert.equal(res.body.error?.code, 'internal');
      assert.ok(!JSON.stringify(res.body).includes('mux'), 'no internal details');
      assert.deepEqual(env.errors, [
        {
          event: 'mux-upload-url.failed',
          data: {
            name: 'MuxApiError',
            where: 'mux.create_upload',
            status: 400,
            ...logged,
            role: 'editor',
          },
        },
      ]);
    }
  },
);
