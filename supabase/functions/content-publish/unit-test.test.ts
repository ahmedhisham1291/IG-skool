// content-publish unit tests (W66c, docs/adr/0067): kinds unit_test_state and unit_test.
import assert from 'node:assert/strict';
import { createPipelineHandler, tokenHash } from '../_shared/pipeline.ts';
import type { AuditEntry } from '../_shared/ports.ts';
import { FakeContentStore } from '../_shared/testing/fake_content.ts';
import { FakeUnitTestStore } from '../_shared/testing/fake_unit_tests.ts';
import { setupVideo } from '../_shared/testing/fake_video.ts';
import type { PublishDeps } from './deps.ts';
import { spec } from './logic.ts';

const KEY = 'b2'.repeat(32);
const UNIT = 'year-8/90-fixture-unit';
const H1 = '1'.repeat(64);
const H2 = '2'.repeat(64);
const Q = (n: number) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

function testText(items: unknown[], extra: Record<string, unknown> = {}) {
  return JSON.stringify({
    format: 'ig-skool/unit-test',
    version: 1,
    title: 'Fixture unit test',
    questions: [{ ref: 'own1', type: 'numeric', stem_md: 'Seven', answer_key: { value: 7 } }],
    items: [...items, { ref: 'own1' }],
    ...extra,
  });
}

function body(overrides: Record<string, unknown> = {}) {
  return {
    kind: 'unit_test',
    unit_key: UNIT,
    school_year: 8,
    subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
    section: { title: 'Fixture unit', position: 90 },
    test_hash: H1,
    test_text: testText([{ lesson: '1-1-alpha', ref: 'spare1' }]),
    publish: false,
    ...overrides,
  };
}

async function world() {
  const content = new FakeContentStore();
  content.tokens.set(await tokenHash(KEY), new Date('2026-12-14T11:00:00Z'));
  content.rows.set(`${UNIT}/1-1-alpha`, {
    source_key: `${UNIT}/1-1-alpha`,
    lesson_id: Q(100),
    pack_hash: H1,
    question_refs: { spare1: Q(1), spare2: Q(2) },
    video_hash: null,
    video_upload_id: null,
    captions_hash: null,
  });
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
  const send = async (b: unknown, token: string | null = KEY) => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await handler(
      new Request('http://localhost/content-publish', {
        method: 'POST',
        headers,
        body: JSON.stringify(b),
      }),
    );
    const json = await res.json();
    return { status: res.status, data: json.data, code: json.error?.code as string | undefined };
  };
  return { content, unitTests, audits, send };
}

Deno.test(
  'unit_test: a new unit test is one exam of the unit section, with its items in order',
  async () => {
    const w = await world();
    const { data, code } = await w.send(body());
    assert.equal(code, undefined);
    assert.deepEqual(
      { created: data.created, changed: data.changed, published: data.published },
      { created: true, changed: true, published: false },
    );
    const exam = w.unitTests.exams.get(data.assessment_id)!;
    assert.equal(exam.title, 'Fixture unit test');
    assert.deepEqual(exam.items, [
      { question_id: Q(1), slot: null },
      { own_ref: 'own1', slot: null },
    ]);
    assert.ok(
      w.content.sections.has(`${w.content.subjects.get('mathematics-year-8')!.id}/Fixture unit`),
    );
    assert.equal(w.audits.at(-1)?.action, 'content.unit_test_published');
    const state = await w.send({ kind: 'unit_test_state', units: [UNIT, 'year-8/91-none'] });
    assert.deepEqual(state.data.units, [
      {
        unit_key: UNIT,
        assessment_id: data.assessment_id,
        test_hash: H1,
        published: false,
        withdrawn: null,
      },
    ]);
  },
);

Deno.test(
  'unit_test: a changed file updates the same exam; the same file changes nothing',
  async () => {
    const w = await world();
    const first = (await w.send(body())).data;
    const same = (await w.send(body())).data;
    assert.equal(same.changed, false);
    const changed = (
      await w.send(
        body({
          test_hash: H2,
          test_text: testText([{ lesson: '1-1-alpha', ref: 'spare2', marks: 3 }]),
        }),
      )
    ).data;
    assert.equal(changed.assessment_id, first.assessment_id, 'same exam: attempts stay');
    assert.equal(changed.created, false);
    assert.deepEqual(w.unitTests.exams.get(first.assessment_id)!.items, [
      { question_id: Q(2), marks: 3, slot: null },
      { own_ref: 'own1', slot: null },
    ]);
    assert.equal(w.unitTests.exams.size, 1);
  },
);

Deno.test('unit_test: published only once every lesson of the unit is', async () => {
  const w = await world();
  const first = (await w.send(body())).data;
  w.unitTests.waiting.set(w.unitTests.exams.get(first.assessment_id)!.sectionId, 2);
  const waiting = (await w.send(body({ publish: true }))).data;
  assert.deepEqual([waiting.published, waiting.lessons_waiting], [false, 2]);
  w.unitTests.waiting.clear();
  const done = (await w.send(body({ publish: true }))).data;
  assert.deepEqual([done.published, done.lessons_waiting, done.changed], [true, 0, false]);
});

Deno.test(
  'unit_test: a test staff hid stays hidden until its file changes (adr 0074)',
  async () => {
    const w = await world();
    const first = (await w.send(body({ publish: true }))).data;
    assert.equal(first.published, true);
    w.unitTests.exams.get(first.assessment_id)!.published = false;
    const hidden = (await w.send(body({ publish: true }))).data;
    assert.deepEqual(
      [hidden.published, hidden.kept_hidden, hidden.lessons_waiting, hidden.changed],
      [false, true, 0, false],
    );
    assert.equal(w.unitTests.exams.get(first.assessment_id)!.published, false, 'still hidden');
    const changed = (
      await w.send(
        body({
          publish: true,
          test_hash: H2,
          test_text: testText([{ lesson: '1-1-alpha', ref: 'spare2' }]),
        }),
      )
    ).data;
    assert.deepEqual([changed.published, changed.kept_hidden], [true, false]);
  },
);

Deno.test('unit_test: refused before anything is written', async () => {
  const w = await world();
  const notImported = await w.send(
    body({ test_text: testText([{ lesson: '1-2-beta', ref: 'x' }]) }),
  );
  assert.equal(notImported.code, 'conflict');
  const unknownRef = await w.send(
    body({ test_text: testText([{ lesson: '1-1-alpha', ref: 'gone' }]) }),
  );
  assert.equal(unknownRef.code, 'conflict');
  const invalid = await w.send(body({ test_text: testText([], { title: '' }) }));
  assert.equal(invalid.code, 'bad_request');
  const otherUnit = await w.send(body({ unit_key: 'year-8/02-other' }));
  assert.equal(otherUnit.code, 'conflict', 'a lesson of another unit is not found');
  const extraField = await w.send({ ...body(), lesson_id: Q(9) });
  assert.equal(extraField.code, 'bad_request');
  const badKey = await w.send(body({ unit_key: 'year-8/../x' }));
  assert.equal(badKey.code, 'bad_request');
  const noKey = await w.send(body(), null);
  assert.notEqual(noKey.status, 200);
  assert.equal(w.unitTests.exams.size, 0);
  assert.equal(w.audits.length, 0);
});

Deno.test('unit_test: a slot of the file reaches the exam with its item (adr 0115)', async () => {
  const w = await world();
  const { data } = await w.send(
    body({ test_text: testText([{ lesson: '1-1-alpha', ref: 'spare2', slot: 4 }]) }),
  );
  assert.deepEqual(w.unitTests.exams.get(data.assessment_id)!.items[0], {
    question_id: Q(2),
    slot: 4,
  });
});

Deno.test(
  'unit test: the figure of an own question is stored drawn, its source apart',
  async () => {
    const { content, send, unitTests } = await world();
    const figure = { kind: 'bricks', rule: 'add', rows: [[null], ['2', '5']] };
    const own = { ref: 'own1', type: 'numeric', stem_md: 'On top?', answer_key: { value: 7 } };
    const check = { figure_check: { measure: 'brick', row: 0, column: 0 } };
    const good = testText([], { questions: [{ ...own, figure, ...check }] });
    assert.equal((await send(body({ test_text: good }))).code, 'feature_off');
    assert.equal(unitTests.exams.size, 0, 'nothing was written');
    content.features.add('question_figures');
    assert.equal((await send(body({ test_text: good }))).status, 200);
    const [stored] = (unitTests.lastTest as { questions: Record<string, unknown>[] }).questions;
    assert.deepEqual(stored?.figure, { v: 1, figure: { kind: 'bricks', rows: figure.rows } });
    assert.deepEqual(stored?.figure_source, { figure, ...check });
    const told = { ...figure, rows: [['7'], ['2', '5']] };
    const bad = testText([], { questions: [{ ...own, figure: told, ...check }] });
    const res = await send(body({ test_text: bad, test_hash: H2 }));
    assert.equal(res.status, 400);
  },
);

Deno.test(
  'unit_test: a unit of exams, and the lesson each own question teaches (adr 0183)',
  async () => {
    const w = await world();
    const test_text = JSON.stringify({
      format: 'ig-skool/unit-test',
      version: 1,
      title: 'Training 1',
      questions: ['own1', 'own2'].map((ref) => ({
        ref,
        type: 'numeric',
        stem_md: ref,
        answer_key: { value: 7 },
      })),
      items: [
        { ref: 'own1', teaches: `${UNIT}/1-1-alpha` },
        { ref: 'own2', teaches: `${UNIT}/1-2-not-imported-yet` },
      ],
    });
    const section = { title: 'Training 1', position: 201, book: 'Training', adopt: false };
    const { data, code } = await w.send(
      body({ section: { ...section, exams_only: true }, test_text, publish: true }),
    );
    assert.equal(code, undefined);
    assert.equal(data.published, true);
    assert.equal(w.content.examSections.size, 1);
    assert.deepEqual(w.unitTests.lessons.get(UNIT), { own1: Q(100) });
    // A question of a lesson has the lesson it is from, by its own id (adr 0192).
    const lessonItem = testText([{ lesson: '1-1-alpha', ref: 'spare2' }]);
    await w.send(body({ test_text: lessonItem, test_hash: H2 }));
    assert.deepEqual(w.unitTests.lessons.get(UNIT), { [Q(2)]: Q(100) });
    const wrong = await w.send(body({ section: { ...section, exams_only: 'yes' } }));
    assert.equal(wrong.code, 'bad_request');
  },
);
