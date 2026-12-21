// The lesson map as applied to content/ (docs/adr/0112, W197): every question of the old lessons
// is in exactly one pack, every one-topic lesson of the map that was made has its quiz, every old
// lesson is a recap item titled "Recap: ...", and every chapter exam fits its size.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { examItems } from './apply.mjs';
import { CHAPTER_EXAM_SIZES, LESSON_MIN_QUIZ } from './build.mjs';
import { esc } from './markdown.mjs';
import { comingSoonPack, fill } from './fill.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const yearDir = path.join(root, 'content/year-8');
const map = JSON.parse(fs.readFileSync(path.join(yearDir, 'lesson-map.json'), 'utf8'));
const lessons = map.books.flatMap((b) =>
  b.units.flatMap((u) => u.items.filter((i) => i.kind === 'lesson')),
);

function packs() {
  const out = new Map();
  for (const unit of fs.readdirSync(yearDir)) {
    const unitDir = path.join(yearDir, unit);
    if (!fs.statSync(unitDir).isDirectory()) continue;
    for (const lesson of fs.readdirSync(unitDir)) {
      const file = path.join(unitDir, lesson, 'pack.json');
      if (fs.existsSync(file))
        out.set(`year-8/${unit}/${lesson}`, JSON.parse(fs.readFileSync(file, 'utf8')));
    }
  }
  return out;
}

// Lessons grow after the map was applied (new questions, slots of alternatives: docs/adr/0115),
// so the map's questions are checked as a floor: each one still in exactly one pack.
test('every old question is in exactly one pack, none lost', () => {
  const all = [...packs().values()].flatMap((p) => p.questions);
  const mapped = lessons.flatMap((l) => [...l.quiz, ...l.chapter_exam_pool].map((q) => q.ref));
  assert.ok(all.length >= mapped.length);
  // A ref is unique in its pack, not across packs: count each ref as often as the map has it.
  const count = (list) => list.reduce((m, r) => m.set(r, (m.get(r) ?? 0) + 1), new Map());
  const inPacks = count(all.map((q) => q.ref));
  for (const [ref, n] of count(mapped)) assert.equal(inPacks.get(ref), n, `${ref} kept`);
  assert.equal(new Set(all.map((q) => `${q.ref}\n${q.stem_md}`)).size, all.length);
});

test('every lesson that was made has its quiz of at least the minimum, and no exam', () => {
  const p = packs();
  const made = Object.entries(map.applied);
  assert.ok(made.length > 100);
  for (const [id, key] of made) {
    const lesson = lessons.find((l) => l.id === id);
    const pack = p.get(key);
    assert.ok(pack, `${id} has no folder`);
    assert.equal(pack.lesson.title, lesson.title);
    assert.ok(pack.quiz.questions.length >= LESSON_MIN_QUIZ, id);
    // Its map questions are still in its pack (in the quiz, or kept in the bank by a slot pass).
    const refs = new Set(pack.questions.map((q) => q.ref));
    for (const q of lesson.quiz) assert.ok(refs.has(q.ref), `${id} keeps ${q.ref}`);
    assert.equal(pack.exam, undefined);
  }
  for (const l of lessons)
    if (l.quiz.length >= LESSON_MIN_QUIZ) assert.ok(map.applied[l.id], `${l.id} was not made`);
});

// docs/adr/0117: every chapter and lesson of the map is shown, the empty ones as coming soon.
test('every lesson of the map has its folder, books.json lists every chapter', () => {
  const { lessons, missing, stale, twice } = fill(map, { write: false });
  assert.equal(lessons.length, 72 + 123 + 83);
  assert.deepEqual(missing, [], 'run node tooling/lesson-map/fill.mjs');
  assert.deepEqual(stale, [], 'books.json is behind the map: run node tooling/lesson-map/fill.mjs');
  assert.deepEqual(twice, []);
  for (const l of lessons) {
    const pack = JSON.parse(
      fs.readFileSync(path.join(root, 'content', l.key, 'pack.json'), 'utf8'),
    );
    assert.equal(pack.lesson.title, l.item.title, l.id);
    if (pack.lesson.coming_soon) {
      assert.equal(pack.quiz, undefined, `${l.id}: a coming-soon lesson has no quiz`);
      assert.equal(pack.exam, undefined, l.id);
    } else assert.ok((pack.quiz?.questions.length ?? 0) >= LESSON_MIN_QUIZ, `${l.id} quiz`);
  }
  const books = JSON.parse(fs.readFileSync(path.join(yearDir, 'books.json'), 'utf8'));
  assert.equal(books.books[0].units.length, 15);
  const main = new Map(books.main.units.map((u) => [u.folder, u.title]));
  assert.equal(
    main.get('02-expressions-formulae-and-equations'),
    'Expressions, formulae and equations',
  );
  assert.equal(main.get('15-distance-area-and-volume'), 'Distance, area and volume');
});

test('a coming-soon pack holds the title and idea only', () => {
  const pack = comingSoonPack({ id: 'L8-3.1a', title: 'Rounding', idea: 'Round to 1 dp.' });
  assert.deepEqual(pack.lesson, {
    title: 'Rounding',
    summary: 'Round to 1 dp.',
    coming_soon: true,
  });
  assert.deepEqual(pack.questions, []);
  assert.equal(pack.quiz, undefined);
});

test('every old lesson is a recap item titled "Recap: ..." with no quiz or exam', () => {
  const p = packs();
  for (const r of map.recaps) {
    const pack = p.get(r.source);
    assert.equal(pack.lesson.kind, 'recap', r.source);
    assert.ok(pack.lesson.title.startsWith('Recap: '), r.source);
    assert.equal(pack.quiz, undefined);
    assert.equal(pack.exam, undefined);
    for (const key of pack.lesson.covers ?? []) assert.ok(p.has(key), `${r.source} covers ${key}`);
  }
});

test('a chapter exam totals one of the sizes, from bank questions of its unit', () => {
  const sizes = CHAPTER_EXAM_SIZES.map((s) => s.marks);
  for (const unit of fs.readdirSync(yearDir)) {
    const file = path.join(yearDir, unit, 'unit-test.json');
    if (!fs.existsSync(file)) continue;
    const t = JSON.parse(fs.readFileSync(file, 'utf8'));
    const total = t.items.reduce((n, i) => {
      const pack = JSON.parse(
        fs.readFileSync(path.join(yearDir, unit, i.lesson, 'pack.json'), 'utf8'),
      );
      const q = pack.questions.find((x) => x.ref === i.ref);
      assert.ok(q, `${unit}: ${i.lesson}#${i.ref}`);
      assert.ok(!(pack.quiz?.questions ?? []).some((x) => x.ref === i.ref), 'a quiz question');
      return n + (i.marks ?? q.marks ?? 1);
    }, 0);
    assert.ok(sizes.includes(total), `${unit} totals ${total}`);
    assert.match(t.title, /^Chapter \d+: /);
  }
});

test('exam items reach the size exactly, round the lessons, or are refused', () => {
  const pools = [
    [
      { lesson: 'a', ref: 'a1', marks: 3 },
      { lesson: 'a', ref: 'a2', marks: 2 },
    ],
    [{ lesson: 'b', ref: 'b1', marks: 2 }],
  ];
  assert.deepEqual(
    examItems(pools, 6).map((i) => [i.ref, i.marks]),
    [
      ['a1', 3],
      ['b1', 2],
      ['a2', 1],
    ],
  );
  assert.equal(examItems(pools, 30), null);
});

test('a table cell escapes a backslash and a pipe', () => {
  assert.equal(esc('a|b'), 'a\\|b');
  assert.equal(esc('\\frac{1}{2}'), '\\\\frac{1}{2}');
  assert.equal(esc('x\\|y'), 'x\\\\\\|y');
});
