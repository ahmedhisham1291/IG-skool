// The lesson map (docs/adr/0112): every question of every old pack lands in exactly one
// one-topic lesson, an old exam question never lands in a quiz, and every old video is placed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, CHAPTER_EXAM_SIZES } from './build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const map = build();
const lessons = map.books.flatMap((b) =>
  b.units.flatMap((u) => u.items.filter((i) => i.kind === 'lesson')),
);

function oldPacks() {
  const dir = path.join(root, 'content/year-8');
  const out = [];
  for (const unit of fs.readdirSync(dir)) {
    if (!fs.statSync(path.join(dir, unit)).isDirectory()) continue;
    for (const lesson of fs.readdirSync(path.join(dir, unit))) {
      const file = path.join(dir, unit, lesson, 'pack.json');
      if (fs.existsSync(file))
        out.push([`year-8/${unit}/${lesson}`, JSON.parse(fs.readFileSync(file, 'utf8'))]);
    }
  }
  return out;
}

test('every question of every old pack is in exactly one lesson', () => {
  const seen = new Map();
  for (const l of lessons)
    for (const q of [...l.quiz, ...l.chapter_exam_pool]) {
      const key = `${q.source}#${q.ref}`;
      assert.equal(seen.has(key), false, `${key} is in ${seen.get(key)} and ${l.id}`);
      seen.set(key, l.id);
    }
  const packs = oldPacks();
  assert.equal(packs.length, 36);
  for (const [source, pack] of packs)
    for (const q of pack.questions)
      assert.ok(seen.has(`${source}#${q.ref}`), `${source}#${q.ref} has no lesson`);
  assert.equal(
    seen.size,
    packs.reduce((a, [, p]) => a + p.questions.length, 0),
  );
});

test('an old exam question goes to a chapter exam, an old quiz question never does', () => {
  const packs = new Map(oldPacks());
  for (const l of lessons) {
    for (const q of l.chapter_exam_pool)
      assert.ok(
        packs.get(q.source).exam.questions.some((x) => x.ref === q.ref),
        `${q.ref} was not an exam question`,
      );
    for (const q of l.quiz)
      assert.ok(
        !(packs.get(q.source).exam?.questions ?? []).some((x) => x.ref === q.ref),
        `${q.ref} was an exam question`,
      );
  }
});

test('lesson ids are unique and every old video is one recap item in one book', () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  assert.equal(map.recaps.length, 36);
  const items = map.books.flatMap((b) =>
    b.units.flatMap((u) =>
      u.items.filter((i) => i.kind === 'recap').map((i) => [b.title, i.source]),
    ),
  );
  assert.equal(items.length, 36);
  for (const r of map.recaps) {
    const placed = items.filter(([, s]) => s === r.source);
    assert.deepEqual(
      placed.map(([b]) => b),
      [r.book],
      r.source,
    );
  }
});

test('a mixed video is a Learner 9 recap and carries a Learner 8 classification', () => {
  for (const r of map.recaps.filter((x) => x.taught === 'mixed')) {
    assert.equal(r.book, 'Learner 9');
    assert.match(r.learner_8.class, /^[abc]$/);
    if (r.learner_8.class === 'b')
      assert.ok(r.learner_8.cut_after_scene >= 1 && r.learner_8.seconds > 0);
  }
  assert.equal(map.recaps.filter((x) => x.taught === 'mixed').length, 20);
});

test('a chapter exam is built only when its pool fills a size', () => {
  const smallest = Math.min(...CHAPTER_EXAM_SIZES.map((s) => s.marks));
  for (const b of map.books)
    for (const u of b.units) {
      const e = u.chapter_exam;
      assert.equal(e.status === 'build', e.pool_marks >= smallest, `${b.title} ${u.number}`);
      if (e.status === 'build') assert.ok(e.pool_marks >= e.marks);
    }
});

test('a table cell escapes a backslash and a pipe', async () => {
  const { esc } = await import('./markdown.mjs');
  assert.equal(esc('a|b'), 'a\\|b');
  assert.equal(esc('\\frac{1}{2}'), '\\\\frac{1}{2}');
  assert.equal(esc('x\\|y'), 'x\\\\\\|y');
});
