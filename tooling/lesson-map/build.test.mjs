// The lesson map as applied to content/ (docs/adr/0112, W197): every question of the old lessons
// is in exactly one pack, every one-topic lesson of the map that was made has its quiz, every old
// lesson is a recap item titled "Recap: ...", and every chapter exam fits its size.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { examItems } from './apply.mjs';
import {
  CHAPTER_EXAM_SIZES,
  LESSON_MIN_QUIZ,
} from '../../packages/shared/src/lesson-pack/course-rules.ts';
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

// The owner, 26 Dec 2026: the books are the only source, so a question on something the books do not
// ask leaves its pack. removed.json names each one, by lesson and ref, with the page that decides.
const removed = JSON.parse(
  fs.readFileSync(path.join(root, 'tooling/lesson-map/removed.json'), 'utf8'),
);
const isRemoved = (id, ref) => removed[map.applied[id]]?.[ref] !== undefined;

test('a removed question is out of its pack and has its reason', () => {
  const p = packs();
  for (const [key, refs] of Object.entries(removed)) {
    assert.ok(p.has(key), key);
    const inPack = new Set(p.get(key).questions.map((q) => q.ref));
    for (const [ref, why] of Object.entries(refs)) {
      assert.ok(!inPack.has(ref), `${key} still holds ${ref}`);
      assert.match(why, /pp?\. \d+/, `${ref} names the page that decides`);
    }
  }
});

// Lessons grow after the map was applied (new questions, slots of alternatives: docs/adr/0115),
// so the map's questions are checked as a floor: each one still in exactly one pack, or removed.
test('every old question is in exactly one pack or removed on purpose, none lost', () => {
  const all = [...packs().values()].flatMap((p) => p.questions);
  const mapped = lessons.flatMap((l) =>
    [...l.quiz, ...l.chapter_exam_pool].map((q) => q.ref).filter((ref) => !isRemoved(l.id, ref)),
  );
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
    for (const q of lesson.quiz)
      assert.ok(refs.has(q.ref) || isRemoved(id, q.ref), `${id} keeps ${q.ref}`);
    assert.equal(pack.exam, undefined);
  }
  for (const l of lessons)
    if (l.quiz.length >= LESSON_MIN_QUIZ) assert.ok(map.applied[l.id], `${l.id} was not made`);
});

// docs/adr/0117: every chapter and lesson of the map is shown, the empty ones as coming soon.
test('every lesson of the map has its folder, books.json lists every chapter', () => {
  const { lessons, missing, stale, twice } = fill(map, { write: false });
  assert.equal(lessons.length, 72 + 139 + 91);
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

// A slot's alternatives (docs/adr/0115) carry equal marks and each try draws one of them, so a
// try totals one alternative per slot; an item with no slot is shown on every try.
// An own question names the lesson that teaches it: every one of a unit of exams only (docs/adr/0183),
// and the bank's questions in a chapter exam (docs/adr/0188).
test('an exam totals one of the sizes a try, a chapter exam from bank questions of its unit', () => {
  const books = JSON.parse(fs.readFileSync(path.join(yearDir, 'books.json'), 'utf8'));
  const training = new Set((books.exams ?? []).flatMap((b) => b.units.map((u) => u.folder)));
  const sizes = CHAPTER_EXAM_SIZES.map((s) => s.marks);
  for (const unit of fs.readdirSync(yearDir)) {
    const file = path.join(yearDir, unit, 'unit-test.json');
    if (!fs.existsSync(file)) continue;
    const t = JSON.parse(fs.readFileSync(file, 'utf8'));
    const slots = new Map();
    t.items.forEach((i, n) => {
      const key = i.slot ?? `item ${n}`;
      if (training.has(unit) || i.teaches) {
        const own = t.questions.find((x) => x.ref === i.ref);
        assert.ok(own, `${unit}: #${i.ref}`);
        assert.ok(fs.existsSync(path.join(root, 'content', i.teaches, 'pack.json')), i.teaches);
        slots.set(key, [...(slots.get(key) ?? []), i.marks ?? own.marks ?? 1]);
        return;
      }
      const pack = JSON.parse(
        fs.readFileSync(path.join(yearDir, unit, i.lesson, 'pack.json'), 'utf8'),
      );
      const q = pack.questions.find((x) => x.ref === i.ref);
      assert.ok(q, `${unit}: ${i.lesson}#${i.ref}`);
      assert.ok(!(pack.quiz?.questions ?? []).some((x) => x.ref === i.ref), 'a quiz question');
      slots.set(key, [...(slots.get(key) ?? []), i.marks ?? q.marks ?? 1]);
    });
    const pooled = t.items.some((i) => i.slot != null);
    for (const [key, marks] of slots) {
      assert.equal(new Set(marks).size, 1, `${unit} slot ${key}: equal marks`);
      if (pooled) assert.ok(marks.length >= 2, `${unit} slot ${key}: two alternatives at least`);
    }
    const total = [...slots.values()].reduce((n, marks) => n + marks[0], 0);
    assert.ok(sizes.includes(total), `${unit} totals ${total} a try`);
    assert.match(
      t.title,
      training.has(unit) ? /^Year 8 Final Exam Training \d+$/ : /^Chapter \d+: /,
    );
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

test('every lesson that was made says in its summary what the map says it is', () => {
  const p = packs();
  for (const [id, key] of Object.entries(map.applied))
    assert.equal(p.get(key).lesson.summary, lessons.find((l) => l.id === id).idea, id);
});

// W207 map fixes. L9-1.3b's questions are powers of negative numbers, not negative indices.
test('L9-1.3b promises what its quiz asks: powers of negative numbers', () => {
  const pack = packs().get(map.applied['L9-1.3b']);
  assert.equal(pack.lesson.title, 'Powers of negative numbers');
  assert.doesNotMatch(pack.lesson.summary, /negative ind/i);
  assert.match(pack.lesson.summary, /powers of negative numbers/);
  for (const { ref } of pack.quiz.questions) {
    const q = pack.questions.find((x) => x.ref === ref);
    const text = [q.stem_md, ...(q.options ?? []).map((o) => o.text_md)].join(' ');
    // `-3^2` too: the trap beside `(-3)^2`.
    assert.match(text, /\(-\d+\)\^|-\d+\^/, `${ref} raises a negative number to a power`);
  }
});

// L8-7.6a's quiz is 10 slots on adding and subtracting fractions; the commutative law went to 7.6b
// (reordering), the brackets question to 7.6a's bank, an integer times a mixed number to 7.4a's bank.
test('L8-7.6a quiz holds its own topic; moved questions live in their lessons', () => {
  const p = packs();
  const quizRefs = (id) => p.get(map.applied[id]).quiz.questions.map((q) => q.ref);
  const p76a = p.get(map.applied['L8-7.6a']);
  const slots = new Set(p76a.quiz.questions.map((q) => q.slot));
  assert.equal(slots.size, 10);
  for (const ref of quizRefs('L8-7.6a'))
    assert.ok(
      p76a.questions.find((q) => q.ref === ref).tags.includes('adding and subtracting'),
      `${ref} adds or subtracts fractions`,
    );
  assert.ok(!quizRefs('L8-7.6a').includes('fe-q16-brackets-first'));
  assert.ok(quizRefs('L8-7.6b').includes('fe-e02-which-law'));
  const l74a = p.get('year-8/07-fractions/7-4-0a-multiplying-by-a-mixed-number');
  const bank = l74a.questions.map((q) => q.ref).filter((ref) => !/^(bank|own)-/.test(ref));
  // Section 7.4 multiplies an integer by a mixed number, so the products of two mixed numbers left.
  assert.deepEqual(bank, ['fe-q09-split-mixed', 'fe-s04-split-mixed', 'fe-e09-split-mixed']);
});
