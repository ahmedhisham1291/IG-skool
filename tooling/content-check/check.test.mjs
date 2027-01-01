import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  assessmentProblems,
  captionProblems,
  htmlText,
  markdownProblems,
  mathStyle,
  packTexts,
  plainProblems,
  questionProblems,
  questionWarnings,
  textStyle,
  unitTestPool,
  unitTestSizeProblems,
  unitTestTexts,
} from './check.mjs';

test('good Markdown with maths has no problem', () => {
  const md =
    '## Title\n\n- $2^{10} = 1024$\n- **bold** and $(-3) \\times 4 = -12$\n\n$$a^m \\times a^n = a^{m+n}$$';
  assert.deepEqual(markdownProblems(md).problems, []);
  assert.equal(markdownProblems(md).fragments.length, 3);
});

test('a formula KaTeX cannot read is a problem', () => {
  assert.ok(markdownProblems('Work out $\\frac{1}{2$.').problems.length > 0);
  assert.ok(markdownProblems('Work out $\\sqrtt{4}$.').problems.length > 0);
});

test('a dollar left open, a table or a link would show as typed', () => {
  assert.ok(markdownProblems('HCF $= 4 \\times 3 = $ **$12$**.').problems.length > 0);
  assert.ok(markdownProblems('| a | b |\n| --- | --- |\n| 1 | 2 |').problems.length > 0);
  assert.ok(markdownProblems('See [this](https://example.com).').problems.length > 0);
});

test('maths that renders but reads wrong', () => {
  assert.ok(mathStyle('3 * 4').length > 0);
  assert.ok(mathStyle('3 x 4').length > 0);
  assert.ok(mathStyle('2^10').length > 0);
  assert.ok(mathStyle('2^-3').length > 0);
  assert.ok(mathStyle('sqrt{9}').length > 0);
  assert.ok(mathStyle('3 × 4').length > 0);
  assert.deepEqual(mathStyle('a^5b^3 \\times 2^{10} \\div \\sqrt{9}'), []);
  assert.ok(textStyle('the answer is -3').length > 0);
  assert.ok(textStyle('work out 3 x 4').length > 0);
  assert.deepEqual(textStyle('Year 8, lesson 1-2'), []);
});

test('titles and the summary are plain text', () => {
  assert.ok(plainProblems('see why $a^0 = 1$').length > 0);
  assert.deepEqual(plainProblems('Indices'), []);
});

test('every text a student sees is listed, without the pictures', () => {
  const pack = {
    lesson: { title: 'T', summary: 'S', notes_md: 'A\n\n![A picture.](diagrams/a.png)\n\nB' },
    questions: [{ ref: 'q', stem_md: 's', options: [{ id: 'a', text_md: 'o' }], solution_md: 'x' }],
    quiz: { title: 'Q' },
  };
  const { plain, md } = packTexts(pack);
  assert.deepEqual(
    plain.map((p) => p[0]),
    ['lesson.title', 'lesson.summary', 'quiz.title'],
  );
  assert.deepEqual(
    md.map((m) => m[1]),
    ['A\n', '\nB', 's', 'o', 'x'],
  );
});

test('captions are WebVTT, in order and readable', () => {
  const good =
    'WEBVTT\n\n1\n00:00:00.000 --> 00:00:02.000\nHello there.\n\n2\n00:00:02.000 --> 00:00:04.000\nNext line.\n';
  assert.deepEqual(captionProblems(good), []);
  assert.ok(captionProblems(good.replace('WEBVTT', 'VTT')).length > 0);
  assert.ok(
    captionProblems(good.replace('00:00:02.000 --> 00:00:04.000', '00:00:01.000 --> 00:00:04.000'))
      .length > 0,
  );
  assert.ok(captionProblems(good.replace('Next line.', 'x'.repeat(60))).length > 0);
  // A rich video's record of its drawn captions: everything but the reading speed (adr 0116).
  const fast = good.replace('Next line.', 'x'.repeat(60));
  assert.deepEqual(captionProblems(fast, { speed: false }), []);
  assert.ok(captionProblems(fast.replace('WEBVTT', 'VTT'), { speed: false }).length > 0);
});

test('a lesson quiz holds at least 3 questions', () => {
  const refs = Array.from({ length: 22 }, (_, i) => `q${i}`);
  const questions = refs.map((ref, i) => ({ ref, marks: i < 10 ? 2 : 1 }));
  const items = (list) => list.map((ref) => ({ ref }));
  const pack = (quiz, exam) => ({
    questions,
    quiz: { questions: quiz },
    ...(exam ? { exam: { questions: exam } } : {}),
  });
  assert.deepEqual(
    assessmentProblems(pack(items(refs.slice(10, 13)))),
    [],
    'a quiz of 3 and no exam',
  );
  assert.ok(assessmentProblems(pack(items(refs.slice(10, 12)))).some((p) => /quiz has 2/.test(p)));
  // docs/adr/0117: a coming-soon lesson has no quiz yet; a quiz of 2 stays refused without it.
  assert.deepEqual(assessmentProblems({ lesson: { coming_soon: true }, questions: [] }), []);
  assert.ok(
    assessmentProblems({ questions: [], lesson: {} }).some((p) => /quiz has 0/.test(p)),
    'an empty lesson must say it is coming soon',
  );
});

test('a one-topic lesson has no exam, not even one of the old 10 questions and 30 marks (adr 0112)', () => {
  const refs = Array.from({ length: 20 }, (_, i) => `q${i}`);
  const questions = refs.map((ref, i) => ({ ref, marks: i < 10 ? 2 : 1 }));
  const items = (list) => list.map((ref) => ({ ref }));
  const exam = { title: 'Exam', questions: items(refs) };
  const rule =
    'a one-topic lesson has no exam (docs/adr/0112); its questions go to the chapter exam (unit-test.json)';
  const lesson = { lesson: {}, questions, quiz: { questions: items(refs.slice(10, 18)) } };
  assert.deepEqual(assessmentProblems(lesson), []);
  assert.deepEqual(assessmentProblems({ ...lesson, exam }), [rule]);
  assert.deepEqual(assessmentProblems({ ...lesson, exam: { questions: items(['q0']) } }), [rule]);
  // A coming-soon pack is a one-topic lesson too (the pack schema also refuses its exam).
  assert.deepEqual(assessmentProblems({ lesson: { coming_soon: true }, questions, exam }), [rule]);
});

test('a recap item has neither quiz nor exam (adr 0112)', () => {
  const recap = { lesson: { kind: 'recap' }, questions: [{ ref: 'a' }] };
  assert.deepEqual(assessmentProblems(recap), []);
  assert.ok(
    assessmentProblems({ ...recap, quiz: { questions: [{ ref: 'a' }] } }).some((p) =>
      /no quiz/.test(p),
    ),
  );
});

test('a unit test gives its title and its own questions to the check (W66c)', () => {
  const { plain, md } = unitTestTexts({
    title: 'Unit test',
    questions: [{ ref: 'own1', stem_md: 'Work out $2 + 2$.', solution_md: '$4$' }],
  });
  assert.deepEqual(plain, [['title', 'Unit test']]);
  assert.deepEqual(md, [
    ['own1.stem_md', 'Work out $2 + 2$.'],
    ['own1.solution_md', '$4$'],
  ]);
});

const mcq = (options, extra = {}) => ({ ref: 'q1', type: 'mcq', options, ...extra });

test('placeholder options are problems (W121, lesson 14.9)', () => {
  const ids = ['a', 'b', 'c', 'd'];
  assert.equal(questionProblems([mcq(ids.map((id) => ({ id, text_md: id })))]).length, 4);
  assert.equal(questionProblems([mcq([{ id: 'a', text_md: ' A ' }])]).length, 1);
  assert.equal(questionProblems([mcq([{ id: 'a', text_md: '' }])]).length, 1);
  assert.equal(questionProblems([mcq([{ id: 'a', text_md: '   ' }])]).length, 1);
  for (const text of ['b', '(c)', 'D.', 'x'])
    assert.equal(questionProblems([mcq([{ id: 'a', text_md: text }])]).length, 1, text);
});

test('real options pass, a point label in maths too', () => {
  const options = ['$A$', 'point $B$', 'An enlargement', '$x = 3$', 'Yes', '$2$', '12'].map(
    (text_md, i) => ({ id: String.fromCharCode(97 + i), text_md }),
  );
  assert.deepEqual(questionProblems([mcq(options)]), []);
});

test('a school-year tag is a problem, other tags are not', () => {
  for (const tag of [
    'year 9',
    'Year 9',
    'year-9',
    'year9',
    'Y9',
    'yr 9',
    'grade 9',
    'year nine',
    ' year 9 ',
  ])
    assert.equal(questionProblems([{ ref: 'q1', type: 'numeric', tags: [tag] }]).length, 1, tag);
  for (const tag of ['level 2', 'exam', 'years and months', 'yearly', 'y-intercept', 'stretch'])
    assert.deepEqual(questionProblems([{ ref: 'q1', type: 'numeric', tags: [tag] }]), [], tag);
});

test('a single-choice question worth more than 1 mark is a warning only', () => {
  const pack = {
    questions: [
      mcq([], { ref: 'm2', marks: 2 }),
      mcq([], { ref: 'm1', marks: 1 }),
      { ref: 'n3', type: 'numeric', marks: 3 },
    ],
    exam: { questions: [{ ref: 'm1', marks: 2 }, { ref: 'n3' }] },
  };
  const warnings = questionWarnings(pack);
  assert.equal(warnings.length, 2);
  assert.ok(warnings[0].startsWith('m2:'));
  assert.ok(warnings[1].startsWith('m1:'));
  assert.deepEqual(questionProblems(pack.questions), []);
});

test('the phone unescapes the same backslash escapes as the web (W121)', async () => {
  const { parseInline, ESCAPABLE } = await import('../../apps/mobile/src/ui/math/markdown.ts');
  const { renderMathMarkdown } = await import('../../apps/web/src/ui/math-markdown-render.ts');
  const webText = (md) => htmlText(renderMathMarkdown(md, true), '');
  const phoneText = (md) =>
    parseInline(md)
      .map((n) => n.v ?? '')
      .join('');
  for (let code = 33; code < 127; code++) {
    const c = String.fromCharCode(code);
    const md = `a \\${c} b`;
    assert.equal(phoneText(md), webText(md), md);
    assert.equal(ESCAPABLE.includes(c), !/[A-Za-z0-9]/.test(c), c);
  }
  assert.equal(phoneText('He said \\"no\\".'), 'He said "no".');
});

test('htmlText drops tags and maths by a scan and decodes entities once', () => {
  assert.equal(htmlText('<p>a <b>b</b></p>', ''), 'a b');
  assert.equal(htmlText('x<math><mi>y</mi></math>z', ' '), 'x z');
  assert.equal(htmlText('&amp;lt;script&amp;gt;', ''), '&lt;script&gt;');
  assert.equal(htmlText('<scr<script>ipt>', ''), 'ipt>');
  assert.equal(htmlText('2 < 3', ''), '2 < 3');
});

// Fresh questions on each try (docs/adr/0115).
const q = (ref, marks = 1) => ({ ref, type: 'numeric', stem_md: ref, marks });

test('a quiz with slots counts its slots and needs two alternatives each', () => {
  const refs = [...'abcdefghij'].flatMap((slot) => [`${slot}1`, `${slot}2`]);
  const questions = [...refs, 'a3'].map((r) => q(r));
  const items = (some) => some.map((ref) => ({ ref, slot: 'abcdefghij'.indexOf(ref[0]) + 1 }));
  const problems = (some) =>
    assessmentProblems({ lesson: {}, questions, quiz: { questions: items(some) } });
  assert.deepEqual(problems(refs), []);
  assert.deepEqual(problems([...refs.slice(0, 19), 'a3']), [
    'quiz: slot 10 has 1 question(s); a quiz slot needs at least 2',
  ]);
  assert.deepEqual(problems(refs.slice(0, 16)), [
    'quiz: the quiz shows 8 questions a try; it must show 10',
  ]);
  assert.deepEqual(problems(['a1', 'b1']), ['the quiz has 2 questions; a lesson needs at least 3']);
});

test('a chapter exam pool reads marks from the lesson packs and checks its slots', () => {
  const packs = { l1: { questions: [q('x', 2), q('y', 2), q('z', 3)] } };
  const test1 = {
    items: [
      { lesson: 'l1', ref: 'x', slot: 1 },
      { lesson: 'l1', ref: 'y', slot: 1 },
      { lesson: 'l1', ref: 'z', slot: 2 },
    ],
  };
  const report = unitTestPool(test1, (f) => packs[f]);
  assert.equal(report.marks, 5);
  assert.deepEqual(report.problems, [
    'slot 1 has 2 question(s); a chapter exam slot needs at least 4',
    'slot 2 has 1 question(s); a chapter exam slot needs at least 4',
  ]);
  // A training exam has two attempts, so two questions in a slot are enough.
  assert.deepEqual(unitTestPool(test1, (f) => packs[f], true).problems, [
    'slot 2 has 1 question(s); a training exam slot needs at least 2',
  ]);
  const uneven = { items: [...test1.items.slice(0, 1), { lesson: 'l1', ref: 'z', slot: 1 }] };
  assert.match(unitTestPool(uneven, (f) => packs[f]).problems.join(), /different marks/);
  const old = {
    items: [
      { lesson: 'l1', ref: 'x' },
      { lesson: 'l1', ref: 'z' },
    ],
  };
  assert.deepEqual(unitTestPool(old, (f) => packs[f]).problems, []);
});

test('every chapter exam is 40 marks, 24 questions, 45 minutes and 4 attempts (CLAUDE.md)', () => {
  const exam = { time_limit_s: 2700, max_attempts: 4 };
  const full = { marks: 40, slots: 24 };
  assert.deepEqual(unitTestSizeProblems(exam, full), []);
  const refused = (test, report) => {
    const problems = unitTestSizeProblems(test, report);
    assert.equal(problems.length, 1, JSON.stringify({ test, report }));
    assert.match(problems[0], /CHAPTER_EXAM_SIZES/);
    return problems[0];
  };
  assert.equal(
    refused({ ...exam, time_limit_s: 2100 }, { marks: 30, slots: 20 }),
    'the chapter exam has 30 marks, 20 questions, 2100 s (35 minutes) and 4 attempts; a chapter exam has 40 marks, 24 questions, 2700 s (45 minutes) and 4 attempts (CHAPTER_EXAM_SIZES)',
  );
  refused({ ...exam, max_attempts: 3 }, full);
  refused({ ...exam, time_limit_s: 3000 }, full);
  refused(exam, { ...full, slots: 25 });
  refused(exam, { ...full, marks: 39 });
  refused({}, full);
});

test('a training exam is 40 marks, 50 minutes and 2 attempts (docs/adr/0183)', () => {
  const training = { time_limit_s: 3000, max_attempts: 2 };
  assert.deepEqual(unitTestSizeProblems(training, { marks: 40, slots: 23 }, true), []);
  assert.match(
    unitTestSizeProblems({ ...training, time_limit_s: 2700 }, { marks: 40, slots: 23 }, true)[0],
    /TRAINING_EXAM_SIZE/,
  );
  assert.equal(unitTestSizeProblems(training, { marks: 40, slots: 24 }).length, 1);
});

test('the size of a pooled chapter exam counts one question per slot', () => {
  const packs = { l1: { questions: Array.from({ length: 48 }, (_, n) => q(`p${n}`, 2)) } };
  const items = Array.from({ length: 48 }, (_, n) => ({
    lesson: 'l1',
    ref: `p${n}`,
    slot: Math.floor(n / 2) + 1,
    marks: n < 16 ? 1 : 2,
  }));
  const test1 = { time_limit_s: 2700, max_attempts: 4, items };
  const report = unitTestPool(test1, (f) => packs[f]);
  assert.equal(report.marks, 40);
  assert.equal(report.slots, 24);
  assert.deepEqual(unitTestSizeProblems(test1, report), []);
});
