import assert from 'node:assert/strict';
import { imageUrlResponse } from '@ig-skool/shared';
import { abuseTests } from '../_shared/testing/abuse.ts';
import { advance, call, setup } from '../_shared/testing/fakes.ts';
import { LEARN } from '../_shared/testing/fake_learning.ts';
import { KID1, KID3, registerKid3, start } from '../_shared/testing/learning_calls.ts';
import { spec } from './logic.ts';

abuseTests({
  spec,
  body: { kind: 'lesson', lesson_id: LEARN.lesson1 },
  goodToken: KID1,
  weakToken: 'parent1:aal1',
  wrongRoleTokens: [],
});

Deno.test('image-url: an attempt gets 10-minute links to its own pictures only', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const res = await call(spec, env, KID1, { kind: 'attempt', attempt_id: attempt.id });
  const data = imageUrlResponse.parse(res.body.data);
  assert.deepEqual(
    data.images.map((i) => i.ref),
    [LEARN.qNum],
  );
  assert.ok(data.images[0]?.url.includes(LEARN.imgNum));
  assert.ok(env.learning.signed.every((s) => s.expiresInS <= 600));
  const expires = new Date(data.expires_at).getTime() - env.world.clock.getTime();
  assert.equal(expires, 600_000);
});

Deno.test('image-url: a question outside the attempt is not_found', async () => {
  const env = setup();
  const { attempt } = await start(env, LEARN.quiz1);
  const res = await call(spec, env, KID1, {
    kind: 'attempt',
    attempt_id: attempt.id,
    question_ids: [LEARN.qNum, LEARN.qExact],
  });
  assert.equal(res.body.error?.code, 'not_found');
  assert.equal(env.learning.signed.length, 1, 'only start-attempt signed anything');
});

Deno.test('image-url: another kid, another family and editors get not_found', async () => {
  const env = setup();
  registerKid3(env);
  const { attempt } = await start(env, LEARN.exam1, KID3);
  for (const token of [KID1, 'parent1:aal2', 'teacher:aal2', 'editor:aal2']) {
    const res = await call(spec, env, token, { kind: 'attempt', attempt_id: attempt.id });
    assert.equal(res.body.error?.code, 'not_found', token);
  }
  const own = await call(spec, env, KID3, { kind: 'attempt', attempt_id: attempt.id });
  assert.equal(imageUrlResponse.parse(own.body.data).images.length, 2);
  const unknown = await call(spec, env, 'admin:aal2', {
    kind: 'attempt',
    attempt_id: crypto.randomUUID(),
  });
  assert.equal(unknown.body.error?.code, 'not_found');
});

Deno.test('image-url: a kid on an unregistered device gets nothing', async () => {
  const env = setup();
  const res = await call(spec, env, 'kid1:session:40000000-0000-4000-8000-0000000000ff', {
    kind: 'lesson',
    lesson_id: LEARN.lesson1,
  });
  assert.equal(res.body.error?.code, 'weak_session');
  assert.equal(env.learning.signed.length, 0);
});

Deno.test(
  'image-url: a lesson signs only its own pictures in the lesson-images bucket',
  async () => {
    const env = setup();
    const other = '5b000000-0000-4000-8000-000000000002.png';
    env.learning.notes.set(
      LEARN.lesson1,
      [
        `![A](lesson-image:${LEARN.imgNote})`,
        `![Missing file](lesson-image:${other})`,
        '![Outside](https://example.org/x.png)',
        `![Again](lesson-image:${LEARN.imgNote})`,
      ].join('\n'),
    );
    env.learning.files.add(`lesson-images/${LEARN.lesson2}/${other}`);
    const res = await call(spec, env, KID1, { kind: 'lesson', lesson_id: LEARN.lesson1 });
    const data = imageUrlResponse.parse(res.body.data);
    assert.deepEqual(
      data.images.map((i) => i.ref),
      [LEARN.imgNote],
    );
    assert.deepEqual(env.learning.signed[0], {
      bucket: 'lesson-images',
      paths: [`${LEARN.lesson1}/${LEARN.imgNote}`, `${LEARN.lesson1}/${other}`],
      expiresInS: 600,
    });
  },
);

Deno.test('image-url: a lesson the caller cannot open is not_found', async () => {
  const env = setup();
  for (const lesson of [LEARN.lesson2, crypto.randomUUID()]) {
    const res = await call(spec, env, KID1, { kind: 'lesson', lesson_id: lesson });
    assert.equal(res.body.error?.code, 'not_found');
  }
});

Deno.test('image-url: repeated calls give fresh links and stop at the rate limit', async () => {
  const env = setup();
  const body = { kind: 'lesson', lesson_id: LEARN.lesson1 };
  const first = imageUrlResponse.parse((await call(spec, env, KID1, body)).body.data);
  advance(env, 60_000);
  const second = imageUrlResponse.parse((await call(spec, env, KID1, body)).body.data);
  assert.ok(second.expires_at > first.expires_at);
  let last = 200;
  for (let i = 0; i < 70; i++) last = (await call(spec, env, KID1, body)).status;
  assert.equal(last, 429);
});

Deno.test('image-url: refuses bad bodies', async () => {
  const env = setup();
  for (const body of [
    { kind: 'lesson' },
    { kind: 'attempt', attempt_id: 'x' },
    { kind: 'attempt', attempt_id: crypto.randomUUID(), question_ids: [] },
    { kind: 'file', path: 'a.png' },
  ]) {
    const res = await call(spec, env, KID1, body);
    assert.equal(res.body.error?.code, 'bad_request', JSON.stringify(body));
  }
});
