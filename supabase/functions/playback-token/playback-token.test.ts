import assert from 'node:assert/strict';
import { PLAYBACK_TOKEN_TTL_S, playbackTokenResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, IDS, setup, T0 } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import {
  NEW_LESSON,
  setupVideo,
  sharedTestKey,
  SIGNING_KEY_ID,
  type VideoEnv,
} from '../_shared/testing/fake_video.ts';
import { KID1 } from '../_shared/testing/learning_calls.ts';
import { verifyJwt } from '../_shared/testing/jwt.ts';
import { spec as saveProgress } from '../save-progress/logic.ts';
import { makeSpec } from './logic.ts';

const body = { lesson_id: LEARN.lesson1 };

abuseTests({
  spec: makeSpec(() => setupVideo().deps),
  body,
  goodToken: KID1,
  weakToken: 'kid2:aal2',
  wrongRoleTokens: [],
});

async function play(video: VideoEnv, token: string, lessonId: string = LEARN.lesson1) {
  const env = setup();
  return {
    env,
    res: await call(
      makeSpec(() => video.deps),
      env,
      token,
      { lesson_id: lessonId },
    ),
  };
}

Deno.test('playback-token: a kid gets signed video and thumbnail tokens for 2 hours', async () => {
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
    {
      id: 'tr2',
      language_code: 'ar',
      name: 'Arabic',
      closed_captions: false,
      status: 'preparing',
      storage_path: null,
    },
  ];
  const { res } = await play(video, KID1);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const data = playbackTokenResponse.parse(res.body.data);
  const exp = Math.floor(T0.getTime() / 1000) + PLAYBACK_TOKEN_TTL_S;
  assert.equal(data.expires_at, new Date(exp * 1000).toISOString());
  assert.equal(data.playback_id, 'play1');
  assert.equal(data.duration_s, 600);
  assert.equal(data.watermark, 'kid_one');
  assert.deepEqual(data.captions, [
    { language_code: 'en', name: 'English', closed_captions: false },
  ]);
  assert.equal(data.stream_url, `https://stream.mux.com/play1.m3u8?token=${data.token}`);
  assert.equal(
    data.thumbnail_url,
    `https://image.mux.com/play1/thumbnail.jpg?token=${data.thumbnail_token}`,
  );

  const publicKey = sharedTestKey().publicKeyPem;
  const v = await verifyJwt(data.token, publicKey);
  assert.deepEqual(v.header, { alg: 'RS256', typ: 'JWT', kid: SIGNING_KEY_ID });
  assert.deepEqual(v.claims, { sub: 'play1', aud: 'v', exp });
  const t = await verifyJwt(data.thumbnail_token, publicKey);
  assert.deepEqual(t.claims, { sub: 'play1', aud: 't', exp });
});

Deno.test('playback-token: a token tampered with does not verify', async () => {
  const { res } = await play(setupVideo(), KID1);
  const token = String(res.body.data?.token);
  const [h, , s] = token.split('.');
  const forged = btoa(JSON.stringify({ sub: 'other', aud: 'v', exp: 9_999_999_999 }))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  await assert.rejects(verifyJwt(`${h}.${forged}.${s}`, sharedTestKey().publicKeyPem), /signature/);
});

Deno.test('playback-token: parents, teachers, editors and admins may preview', async () => {
  for (const [token, label] of [
    ['parent1:aal2', 'parent1'],
    ['parent2:aal2', 'parent2'],
    ['teacher:aal2', 'teacher'],
    ['editor:aal2', 'editor'],
    ['admin:aal2', 'admin'],
  ]) {
    const { res } = await play(setupVideo(), token);
    assert.equal(res.status, 200, token);
    assert.equal(res.body.data?.watermark, label, 'adults are marked with their display name');
  }
});

Deno.test(
  'playback-token: weak adult sessions and unregistered kid sessions are refused',
  async () => {
    for (const token of [
      'parent1:aal1',
      'editor:aal1',
      'kid1:aal2',
      'kid1:session:30000000-0000-4000-8000-0000000000ff',
    ]) {
      const { res } = await play(setupVideo(), token);
      assert.equal(res.body.error?.code, 'weak_session', token);
    }
  },
);

Deno.test('playback-token: no access to the lesson is forbidden', async () => {
  const { res } = await play(setupVideo(), KID1, LEARN.lesson2);
  assert.equal(res.status, 403);
  assert.equal(res.body.error?.code, 'forbidden');
  const env = setup();
  env.learning.accessible.add(LEARN.lesson2);
  const editor = await call(
    makeSpec(() => setupVideo().deps),
    env,
    'editor:aal2',
    { lesson_id: LEARN.lesson2 },
  );
  assert.equal(editor.status, 200, 'with access (an editor on a draft) the video plays');
});

Deno.test('playback-token: a lesson without a ready video answers conflict', async () => {
  const video = setupVideo();
  const env = setup();
  env.learning.accessible.add(NEW_LESSON);
  const none = await call(
    makeSpec(() => video.deps),
    env,
    KID1,
    { lesson_id: NEW_LESSON },
  );
  assert.equal(none.body.error?.code, 'conflict');
  video.store.rows.get(LEARN.lesson1)!.status = 'uploading';
  const { res } = await play(video, KID1);
  assert.equal(res.body.error?.code, 'conflict');
});

Deno.test('playback-token: answers not_configured while Mux is not set up', async () => {
  const { res } = await play(setupVideo({ mux: false }), KID1);
  assert.equal(res.status, 503);
  assert.equal(res.body.error?.code, 'not_configured');
});

Deno.test(
  'playback-token: refuses a bad lesson id and repeats give fresh valid tokens',
  async () => {
    const video = setupVideo();
    const env = setup();
    const bad = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      { lesson_id: 'lesson1' },
    );
    assert.equal(bad.body.error?.code, 'bad_request');
    const a = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      body,
    );
    const b = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      body,
    );
    assert.equal(a.status, 200);
    assert.equal(b.body.data?.playback_id, a.body.data?.playback_id);
  },
);

// The watch row opens with the kid's first playable token (docs/adr/0110), so the first
// save-progress may keep what was watched since then, not only the 75-second slack.
const ROW = `${IDS.kid1}:${LEARN.lesson1}`;

Deno.test(
  "playback-token: a kid opens the lesson's watch row once, with nothing watched",
  async () => {
    const video = setupVideo();
    const env = setup();
    const first = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      body,
    );
    assert.equal(first.status, 200);
    assert.deepEqual(env.learning.progress.get(ROW), {
      kid_id: IDS.kid1,
      lesson_id: LEARN.lesson1,
      watched_s: 0,
      watched_pct: 0,
      last_position_s: 0,
      completed_at: null,
      updated_at: T0.toISOString(),
    });
    advance(env, 3600_000);
    const again = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      body,
    );
    assert.equal(again.status, 200);
    assert.equal(env.learning.progress.get(ROW)?.updated_at, T0.toISOString(), 'not touched');
  },
);

Deno.test('playback-token: a first save keeps what was watched since the token', async () => {
  const video = setupVideo();
  const env = setup();
  assert.equal(
    (
      await call(
        makeSpec(() => video.deps),
        env,
        KID1,
        body,
      )
    ).status,
    200,
  );
  advance(env, 240_000);
  const saved = await call(saveProgress, env, KID1, {
    lesson_id: LEARN.lesson1,
    ranges: [[0, 240]],
    position_s: 240,
  });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(saved.body.data?.watched_s, 240);
});

Deno.test('playback-token: adults who preview open no watch row', async () => {
  for (const token of ['parent1:aal2', 'teacher:aal2', 'editor:aal2', 'admin:aal2']) {
    const { env, res } = await play(setupVideo(), token);
    assert.equal(res.status, 200, token);
    assert.equal(env.learning.progress.size, 0, token);
  }
});

Deno.test(
  'playback-token: a refused lesson or one without a ready video opens no row',
  async () => {
    const refused = await play(setupVideo(), KID1, LEARN.lesson2);
    assert.equal(refused.res.status, 403);
    assert.equal(refused.env.learning.progress.size, 0);
    const video = setupVideo();
    video.store.rows.get(LEARN.lesson1)!.status = 'uploading';
    const notReady = await play(video, KID1);
    assert.equal(notReady.res.body.error?.code, 'conflict');
    assert.equal(notReady.env.learning.progress.size, 0);
  },
);

Deno.test(
  'playback-token: a failed row write still gives the token and logs a code only',
  async () => {
    const video = setupVideo();
    const env = setup();
    env.learning.openProgressFails = true;
    const res = await call(
      makeSpec(() => video.deps),
      env,
      KID1,
      body,
    );
    assert.equal(res.status, 200, JSON.stringify(res.body));
    playbackTokenResponse.parse(res.body.data);
    assert.deepEqual(env.errors, [
      {
        event: 'playback-token.open_progress_failed',
        data: { name: 'Error', where: 'lesson_progress.open' },
      },
    ]);
  },
);
