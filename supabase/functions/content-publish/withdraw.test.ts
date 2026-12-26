// content-publish, kinds withdraw and unit_test_withdraw (W320, docs/adr/0129): only a folder the
// pipeline imported, only with the key of a live run, the same call twice changes nothing, and the
// marker outlives every publish until the pack is imported without it.
import assert from 'node:assert/strict';
import { createPipelineHandler, tokenHash } from '../_shared/pipeline.ts';
import type { AuditEntry } from '../_shared/ports.ts';
import { FakeContentStore } from '../_shared/testing/fake_content.ts';
import { FakeUnitTestStore } from '../_shared/testing/fake_unit_tests.ts';
import { setupVideo } from '../_shared/testing/fake_video.ts';
import type { PublishDeps } from './deps.ts';
import { spec } from './logic.ts';

const KEY = 'c3'.repeat(32);
const UNIT = 'year-8/07-fractions';
const SOURCE = `${UNIT}/7-6-0b-reordering`;
const marker = { reason: 'Learner 8, section 7.6, page 160: not taught', date: '2026-12-26' };
const hash = (c: string) => c.repeat(64);

const place = {
  school_year: 8,
  subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
  section: { title: 'Fractions', position: 7 },
};
const importBody = (lesson: Record<string, unknown> = {}, pack_hash = hash('a')) => ({
  kind: 'import',
  source_key: SOURCE,
  ...place,
  position: 0,
  pack_hash,
  pack_text: JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Reordering', ...lesson },
    questions: [{ ref: 'q1', type: 'numeric', stem_md: 'Two and two', answer_key: { value: 4 } }],
  }),
  pictures: [],
});
const testBody = (extra: Record<string, unknown> = {}) => ({
  kind: 'unit_test',
  unit_key: UNIT,
  ...place,
  test_hash: hash('1'),
  test_text: JSON.stringify({
    format: 'ig-skool/unit-test',
    version: 1,
    title: 'Chapter 7 exam',
    items: [{ lesson: '7-6-0b-reordering', ref: 'q1' }],
    ...extra,
  }),
  publish: true,
});
const withdraw = (withdrawn: unknown = marker, source_key = SOURCE) => ({
  kind: 'withdraw',
  source_key,
  withdrawn,
});

async function world() {
  const content = new FakeContentStore();
  content.tokens.set(await tokenHash(KEY), new Date('2026-12-14T11:00:00Z'));
  const unitTests = new FakeUnitTestStore();
  const audits: AuditEntry[] = [];
  const deps: PublishDeps = {
    content,
    unitTests,
    video: setupVideo().deps,
    store: { audit: (e) => (audits.push(e), Promise.resolve()) },
    publishTokenLive: (h) => content.publishTokenLive(h),
    rateLimit: () => Promise.resolve(true),
    now: content.now,
    log: { error: () => {} },
  };
  const handler = createPipelineHandler(spec, () => deps);
  const send = async (body: unknown, token = KEY) => {
    const res = await handler(
      new Request('http://localhost/content-publish', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      }),
    );
    const json = await res.json();
    return { data: json.data, code: json.error?.code as string | undefined };
  };
  const lesson = () => [...content.lessons.values()][0];
  const state = async () => (await send({ kind: 'state', sources: [SOURCE] })).data.sources[0];
  return { content, unitTests, audits, send, lesson, state };
}

async function live() {
  const w = await world();
  await w.send(importBody());
  assert.equal((await w.send({ kind: 'publish', source_key: SOURCE })).data.outcome, 'published');
  return w;
}

Deno.test(
  'withdraw: a live lesson becomes a draft with its reason; nothing is deleted',
  async () => {
    const w = await live();
    const questions = w.content.questionIds.size;
    assert.equal((await w.send(withdraw())).data.changed, true);
    assert.equal(w.lesson().status, 'draft');
    const state = await w.state();
    assert.deepEqual(state.withdrawn, marker);
    assert.equal(state.lesson_status, 'draft');
    assert.equal(w.content.lessons.size, 1);
    assert.equal(w.content.questionIds.size, questions);
  },
);

Deno.test(
  'withdraw: a replayed call changes and logs nothing; a publish leaves it out',
  async () => {
    const w = await live();
    await w.send(withdraw());
    assert.equal((await w.send(withdraw())).data.changed, false);
    assert.equal(w.content.withdrawals.length, 1);
    const published = (await w.send({ kind: 'publish', source_key: SOURCE })).data;
    assert.deepEqual([published.outcome, published.status], ['withdrawn', 'draft']);
    assert.equal(w.lesson().status, 'draft');
    assert.equal(w.audits.at(-1)?.action, 'content.lesson_kept_withdrawn');
  },
);

Deno.test('withdraw: an import without the marker ends it and the lesson publishes', async () => {
  const w = await live();
  await w.send(withdraw());
  // The pack as it was before the marker: the same hash.
  await w.send(importBody());
  assert.equal((await w.state()).withdrawn, null);
  assert.equal(w.lesson().status, 'draft', 'the import alone shows nothing');
  assert.equal((await w.send({ kind: 'publish', source_key: SOURCE })).data.outcome, 'published');
});

Deno.test('withdraw: a pack that carries the marker is never imported', async () => {
  const w = await live();
  assert.equal((await w.send(importBody({ withdrawn: marker }, hash('b')))).code, 'bad_request');
  assert.equal((await w.state()).pack_hash, hash('a'));
});

Deno.test('withdraw: abuse is refused and changes nothing', async () => {
  const w = await live();
  // A lesson that is not in the pipeline's pack set, such as one made by hand in the panel.
  assert.equal((await w.send(withdraw(marker, `${UNIT}/9-9-not-imported`))).code, 'not_found');
  for (const body of [
    withdraw({ ...marker, reason: `page 1 ${'x'.repeat(400)}` }),
    withdraw({ ...marker, reason: 'no place in the book' }),
    withdraw({ reason: marker.reason }),
    withdraw({ ...marker, date: 'yesterday' }),
    withdraw(null),
    { ...withdraw(), lesson_id: 'd0000000-0000-4000-8000-000000000001' },
    withdraw(marker, `${UNIT}/../x`),
  ])
    assert.equal((await w.send(body)).code, 'bad_request', JSON.stringify(body).slice(0, 90));
  assert.equal((await w.send(withdraw(), 'd4'.repeat(32))).code, 'unauthenticated');
  // The same request replayed after its run closed or ran out of time.
  w.content.now = () => new Date('2026-12-14T12:00:00Z');
  assert.equal((await w.send(withdraw())).code, 'unauthenticated');
  assert.equal(w.lesson().status, 'published');
  assert.equal(w.content.withdrawals.length, 0);
});

Deno.test('withdraw: an exam cannot take a question of a withdrawn lesson', async () => {
  const w = await live();
  await w.send(withdraw());
  assert.equal((await w.send(testBody())).code, 'conflict');
  assert.equal(w.unitTests.exams.size, 0);
});

Deno.test('unit_test_withdraw: off until the file is imported without the marker', async () => {
  const w = await live();
  assert.equal((await w.send(testBody())).data.published, true);
  const off = { kind: 'unit_test_withdraw', unit_key: UNIT, withdrawn: marker };
  assert.equal((await w.send(off)).data.changed, true);
  assert.equal((await w.send(off)).data.changed, false);
  const [state] = (await w.send({ kind: 'unit_test_state', units: [UNIT] })).data.units;
  assert.deepEqual([state.published, state.withdrawn], [false, marker]);
  assert.equal((await w.send(testBody({ withdrawn: marker }))).code, 'bad_request');
  assert.equal(
    (await w.send({ ...off, unit_key: 'year-8/08-shapes' })).code,
    'not_found',
    'a unit whose test was never imported',
  );
  const back = (await w.send(testBody())).data;
  assert.deepEqual([back.changed, back.published], [true, true]);
});
