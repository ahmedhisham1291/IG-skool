import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  assessmentProblems,
  captionProblems,
  markdownProblems,
  mathStyle,
  packTexts,
  plainProblems,
  textStyle,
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
});

test('a lesson exam totals 30 marks and the quiz and the exam hold at least 10 questions', () => {
  const refs = Array.from({ length: 22 }, (_, i) => `q${i}`);
  const questions = refs.map((ref, i) => ({ ref, marks: i < 10 ? 2 : 1 }));
  const items = (list) => list.map((ref) => ({ ref }));
  const pack = (quiz, exam) => ({
    questions,
    quiz: { questions: quiz },
    exam: { questions: exam },
  });
  // Exam: ten 2-mark questions (20) and ten 1-mark questions (10) is 30.
  const exam = items(refs.slice(0, 20));
  assert.deepEqual(assessmentProblems(pack(items(refs.slice(10, 20)), exam)), []);
  assert.ok(
    assessmentProblems(pack(items(refs.slice(10, 19)), exam)).some((p) => /quiz has 9/.test(p)),
  );
  assert.ok(
    assessmentProblems(pack(items(refs.slice(10, 20)), exam.slice(0, 19))).some((p) =>
      /29 marks/.test(p),
    ),
  );
  const override = [...exam.slice(0, 19), { ref: 'q19', marks: 2 }];
  assert.ok(
    assessmentProblems(pack(items(refs.slice(10, 20)), override)).some((p) => /31 marks/.test(p)),
  );
  assert.ok(
    assessmentProblems({ questions, quiz: { questions: [] } }).some((p) => /exam has 0/.test(p)),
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
