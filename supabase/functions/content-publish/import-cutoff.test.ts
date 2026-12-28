// A-42: a folder's first import can be cut off at any call it makes to the project, before the
// call did its work or after it did and only the answer was lost. For every such point, the next
// run of the same folder finishes the import by itself, with one lesson and nothing left over.
import assert from 'node:assert/strict';
import { FakeContentStore } from '../_shared/testing/fake_content.ts';
import { FakeUnitTestStore } from '../_shared/testing/fake_unit_tests.ts';
import { setupVideo } from '../_shared/testing/fake_video.ts';
import type { PublishDeps } from './deps.ts';
import { importLesson } from './import.ts';
import { spec } from './logic.ts';
import { input } from './schema.ts';

const COVERED = 'year-8/01-integers/1-1-factors';
const RECAP = 'year-8/01-integers/1-2-recap';
const HASH = 'f'.repeat(64);
const PNG = btoa(String.fromCharCode(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3));

type ImportInput = Parameters<typeof importLesson>[1];

function body(sourceKey: string, lesson: Record<string, unknown>, pictures: string[]): ImportInput {
  const parsed = input.parse({
    kind: 'import',
    source_key: sourceKey,
    school_year: 8,
    subject: { slug: 'mathematics-year-8', title: 'Mathematics' },
    section: { title: 'Integers', position: 1 },
    also: [{ section: { title: 'More integers', position: 2 }, position: 4 }],
    position: 3,
    pack_hash: HASH,
    pack_text: JSON.stringify({
      format: 'ig-skool/lesson-pack',
      version: 1,
      lesson: { notes_md: pictures.map((p) => `![Tree](diagrams/${p})`).join('\n\n'), ...lesson },
      questions: [
        { ref: 'q1', type: 'numeric', stem_md: 'What is 2 + 2?', answer_key: { value: 4 } },
      ],
    }),
    pictures: pictures.map((file) => ({ file, data_base64: PNG })),
  });
  return parsed.kind === 'import' ? parsed : assert.fail();
}

const covered = () => body(COVERED, { title: 'Factors' }, []);
// A recap item with two pictures and a second unit: its import takes every step there is.
const recap = () =>
  body(RECAP, { title: 'Recap: factors', kind: 'recap', covers: [COVERED] }, ['a.png', 'b.png']);

interface Call {
  /** The method and which of its calls this is: "storePicture 2". */
  name: string;
}
interface Cut extends Call {
  when: 'before' | 'after';
}

/** A project that holds the covered lesson; `cut` breaks one call of what is imported next. */
async function world() {
  const content = new FakeContentStore();
  const calls: Call[] = [];
  const counts = new Map<string, number>();
  let cut: Cut | null = null;
  const step = async <T>(method: string, work: () => Promise<T>): Promise<T> => {
    const n = (counts.get(method) ?? 0) + 1;
    counts.set(method, n);
    const name = `${method} ${n}`;
    calls.push({ name });
    const here = cut?.name === name ? cut : null;
    if (here?.when === 'before') throw new Error(`${name}: refused`);
    const answer = await work();
    if (here) throw new Error(`${name}: answer lost`);
    return answer;
  };
  const watched = new Proxy(content, {
    get(target, key) {
      const value = Reflect.get(target, key, target);
      if (typeof value !== 'function') return value;
      return (...args: unknown[]) =>
        step(String(key), () => Promise.resolve(value.apply(target, args)));
    },
  });
  const deps: PublishDeps = {
    content: watched,
    unitTests: new FakeUnitTestStore(),
    video: setupVideo().deps,
    store: { audit: () => step('audit', () => Promise.resolve()) },
    publishTokenLive: () => Promise.resolve(true),
    rateLimit: () => Promise.resolve(true),
    now: content.now,
    log: { error: () => {} },
  };
  await importLesson(deps, covered());
  calls.length = 0;
  counts.clear();
  return { content, deps, calls, cutAt: (next: Cut | null) => (cut = next) };
}

type World = Awaited<ReturnType<typeof world>>;

/** What the publishing tool does with the folder on its next run (tooling/content-publish). */
async function nextRun(w: World) {
  if (w.content.rows.get(RECAP)?.pack_hash !== HASH) await importLesson(w.deps, recap());
  return spec.run(w.deps, { kind: 'publish', source_key: RECAP });
}

/** What the project holds of the folder, without the ids that differ from one import to another. */
function held(w: World) {
  const lessons = [...w.content.lessons.values()].filter((l) => l.title === 'Recap: factors');
  assert.equal(lessons.length, 1, 'one lesson');
  const lesson = lessons[0]!;
  const row = w.content.rows.get(RECAP);
  const named = [...lesson.notes.matchAll(/lesson-image:([^)\s]+)/g)].map((m) => m[1]!);
  return {
    owned: row?.lesson_id === lesson.id,
    packHash: row?.pack_hash,
    refs: Object.keys(row?.question_refs ?? {}),
    questions: w.content.questionIds.size,
    status: lesson.status,
    position: lesson.position,
    pictures: named.length,
    picturesKept:
      [...(w.content.pictures.get(lesson.id) ?? [])].sort().join() === [...named].sort().join(),
    placements: w.content.placements.get(lesson.id)?.map((p) => p.position),
    covers: w.content.covers.get(lesson.id),
    coversRight: w.content.covers.get(lesson.id)?.[0] === w.content.rows.get(COVERED)?.lesson_id,
  };
}

const whole = await world();
await importLesson(whole.deps, recap());
const steps = [...whole.calls];
await nextRun(whole);
const expected = held(whole);

Deno.test('content-publish: an import that is not cut off takes every step', () => {
  assert.deepEqual(
    { ...expected, covers: expected.covers?.length },
    {
      owned: true,
      packHash: HASH,
      refs: ['q1'],
      questions: 2,
      status: 'published',
      position: 3,
      pictures: 2,
      picturesKept: true,
      placements: [4],
      covers: 1,
      coversRight: true,
    },
  );
  const names = steps.map((s) => s.name);
  for (const name of ['importPack 1', 'storePicture 2', 'placeLesson 1', 'setRecapCovers 1'])
    assert.ok(names.includes(name), name);
});

for (const step of steps) {
  for (const when of ['before', 'after'] as const) {
    Deno.test(
      `content-publish: a first import cut off ${when} ${step.name} is finished by the next run`,
      async () => {
        const w = await world();
        w.cutAt({ ...step, when });
        await assert.rejects(importLesson(w.deps, recap()), new RegExp(step.name));
        const left = [...w.content.lessons.values()].find((l) => l.title === 'Recap: factors');
        if (left) assert.equal(left.status, 'draft', 'nobody sees the unfinished lesson');
        w.cutAt(null);
        await nextRun(w);
        const now = held(w);
        assert.deepEqual(
          { ...now, covers: now.covers?.length },
          {
            ...expected,
            covers: expected.covers?.length,
          },
        );
        if (left) assert.ok(w.content.lessons.has(left.id), 'the same lesson is finished');
      },
    );
  }
}

Deno.test('content-publish: an update whose covers fail is not recorded as finished', async () => {
  const w = await world();
  await importLesson(w.deps, recap());
  w.cutAt({ name: 'setRecapCovers 2', when: 'before' });
  const changed = { ...recap(), pack_hash: 'e'.repeat(64) };
  await assert.rejects(importLesson(w.deps, changed), /setRecapCovers/);
  assert.equal(w.content.rows.get(RECAP)!.pack_hash, HASH, 'the next run sends it again');
});

Deno.test('content-publish: a cut-off import never takes over a lesson made by hand', async () => {
  const w = await world();
  const place = [...w.content.lessons.values()][0]!;
  const byHand = { ...place, id: 'by-hand', title: 'Recap: factors', notes: 'Ours' };
  w.content.lessons.set(byHand.id, { ...byHand });
  for (let run = 0; run < 2; run++)
    await assert.rejects(importLesson(w.deps, recap()), /did not make/);
  assert.deepEqual(w.content.lessons.get(byHand.id), byHand, 'left exactly as it was');
  assert.equal(w.content.lessons.size, 2, 'no second copy');
  assert.equal(w.content.rows.has(RECAP), false);
});
