import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { mark } from '../marking/index.ts';
import { LESSON_PACK_MAX_BYTES, lessonPackSchema, parseLessonPack } from './pack.ts';

// The complete example of docs/LESSON_PACK.md: the documentation is tested, so it stays true.
function documentedExample(): string {
  const doc = readFileSync(new URL('../../../../docs/LESSON_PACK.md', import.meta.url), 'utf8');
  const match = /## Complete example\s+```json\n([\s\S]*?)\n```/.exec(doc);
  if (!match?.[1]) throw new Error('docs/LESSON_PACK.md has no complete example');
  return match[1];
}

function example(): Record<string, unknown> {
  return JSON.parse(documentedExample()) as Record<string, unknown>;
}

type Path = ReadonlyArray<string | number>;
const REMOVE = Symbol('remove');

/** The example with values set (or removed) at paths, as text. */
function withChange(...edits: Array<[Path, unknown]>): string {
  const pack = example();
  for (const [path, value] of edits) {
    let node = pack as Record<string | number, unknown>;
    for (const key of path.slice(0, -1)) node = node[key] as Record<string | number, unknown>;
    const last = path[path.length - 1] as string | number;
    // JSON.stringify leaves out undefined fields.
    node[last] = value === REMOVE ? undefined : value;
  }
  return JSON.stringify(pack);
}

function issuePaths(text: string): string[] {
  const result = parseLessonPack(text);
  return result.ok ? [] : result.issues.map((i) => i.path);
}

describe('the documented example', () => {
  it('is a valid pack', () => {
    const result = parseLessonPack(documentedExample());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.pack.questions).toHaveLength(4);
    expect(result.pack.exam?.time_limit_s).toBe(900);
  });

  it('fills defaults', () => {
    const result = parseLessonPack(documentedExample());
    if (!result.ok) throw new Error('invalid');
    const last = result.pack.questions[3];
    expect(last?.calculator).toBe(true);
    expect(result.pack.questions[0]?.options).toHaveLength(4);
    expect(result.pack.questions[1]?.options).toBeNull();
  });

  it('has keys the marking engine accepts', () => {
    const result = parseLessonPack(documentedExample());
    if (!result.ok) throw new Error('invalid');
    const [mcq, exact, numeric] = result.pack.questions;
    expect(mark(mcq, mcq?.answer_key, { choice: 'b' }).isCorrect).toBe(true);
    expect(mark(exact, exact?.answer_key, { text: '25π cm²' }).isCorrect).toBe(true);
    expect(mark(numeric, numeric?.answer_key, { text: '63.6' }).isCorrect).toBe(true);
  });
});

describe('parseLessonPack', () => {
  it('refuses text that is not JSON', () => {
    expect(parseLessonPack('{ nope')).toEqual({ ok: false, reason: 'not_json', issues: [] });
  });

  it('refuses a file over the size limit before parsing', () => {
    const big = `"${'x'.repeat(LESSON_PACK_MAX_BYTES)}"`;
    expect(parseLessonPack(big)).toMatchObject({ ok: false, reason: 'too_large' });
  });

  it('refuses another format or version', () => {
    expect(issuePaths(withChange([['format'], 'other']))).toContain('format');
    expect(issuePaths(withChange([['version'], 2]))).toContain('version');
  });

  it('refuses unknown fields', () => {
    expect(issuePaths(withChange([['lesson', 'video'], 'x']))).toEqual(['lesson']);
    expect(issuePaths(withChange([['questions', 0, 'answer'], 'b']))).toEqual(['questions[0]']);
  });

  it('places question problems in the file', () => {
    const text = withChange(
      [['questions', 0, 'answer_key'], { correct: 'z' }],
      [['questions', 2, 'answer_key'], { value: 'many' }],
    );
    expect(issuePaths(text)).toEqual(
      expect.arrayContaining(['questions[0].answer_key.correct', 'questions[2].answer_key.value']),
    );
  });

  it('refuses a missing or bad ref', () => {
    expect(issuePaths(withChange([['questions', 1, 'ref'], REMOVE]))).toContain('questions[1].ref');
    expect(issuePaths(withChange([['questions', 1, 'ref'], 'Bad Ref']))).toContain(
      'questions[1].ref',
    );
  });

  it('refuses duplicate refs and refs that name no question', () => {
    expect(issuePaths(withChange([['questions', 1, 'ref'], 'area-formula']))).toContain(
      'questions[1].ref',
    );
    expect(issuePaths(withChange([['quiz', 'questions', 0, 'ref'], 'nothing']))).toEqual([
      'quiz.questions[0].ref',
    ]);
    expect(issuePaths(withChange([['exam', 'questions', 3], { ref: 'area-3sf' }]))).toEqual([
      'exam.questions[3].ref',
    ]);
  });

  it('refuses a question in both the quiz and the exam', () => {
    expect(issuePaths(withChange([['quiz', 'questions', 1], { ref: 'area-3sf' }]))).toEqual([
      'exam.questions[1].ref',
    ]);
  });

  it('checks exam limits', () => {
    expect(issuePaths(withChange([['exam', 'time_limit_s'], 10]))).toEqual(['exam.time_limit_s']);
    expect(issuePaths(withChange([['exam', 'max_attempts'], 0]))).toEqual(['exam.max_attempts']);
  });

  it("leaves exam limits to the admin's settings and allows a pack without quiz or exam", () => {
    const parsed = lessonPackSchema.parse(
      JSON.parse(
        withChange(
          [['exam', 'time_limit_s'], REMOVE],
          [['exam', 'max_attempts'], REMOVE],
          [['quiz'], REMOVE],
        ),
      ),
    );
    expect(parsed.exam?.time_limit_s).toBeUndefined();
    expect(parsed.exam?.max_attempts).toBeUndefined();
    expect(JSON.parse(JSON.stringify(parsed)).exam).not.toHaveProperty('time_limit_s');
    expect(parsed.quiz).toBeUndefined();
  });

  // docs/adr/0117: a lesson planned in the map and shown before it has anything in it.
  it('takes a coming-soon lesson with no questions, never with a quiz, an exam or as a recap', () => {
    const soon = withChange(
      [['lesson', 'coming_soon'], true],
      [['questions'], []],
      [['quiz'], REMOVE],
      [['exam'], REMOVE],
    );
    expect(parseLessonPack(soon).ok).toBe(true);
    const withQuiz = JSON.parse(soon) as Record<string, unknown>;
    const quiz = example().quiz;
    expect(issuePaths(JSON.stringify({ ...withQuiz, quiz }))).toContain('quiz');
    expect(issuePaths(withChange([['lesson', 'coming_soon'], true]))).toEqual(
      expect.arrayContaining(['quiz', 'exam']),
    );
    const recap = withChange(
      [['lesson', 'coming_soon'], true],
      [['lesson', 'kind'], 'recap'],
      [['lesson', 'title'], 'Recap: Area'],
      [['quiz'], REMOVE],
      [['exam'], REMOVE],
    );
    expect(issuePaths(recap)).toContain('lesson.coming_soon');
    const empty = withChange([['questions'], []], [['quiz'], REMOVE], [['exam'], REMOVE]);
    expect(issuePaths(empty)).toContain('questions');
  });

  it('takes an optional lab slug', () => {
    expect(lessonPackSchema.parse(example()).lesson.lab_slug).toBeUndefined();
    const withLab = parseLessonPack(
      withChange([['lesson', 'lab_slug'], 'y8-1-3-square-cube-roots']),
    );
    expect(withLab.ok && withLab.pack.lesson.lab_slug).toBe('y8-1-3-square-cube-roots');
    expect(issuePaths(withChange([['lesson', 'lab_slug'], 'https://example.com/lab']))).toEqual([
      'lesson.lab_slug',
    ]);
    expect(issuePaths(withChange([['lesson', 'lab_slug'], null]))).toEqual(['lesson.lab_slug']);
  });

  it('cleans tags', () => {
    const parsed = lessonPackSchema.parse(
      JSON.parse(
        withChange([
          ['questions', 0, 'tags'],
          [' Circles ', 'circles', 'area'],
        ]),
      ),
    );
    expect(parsed.questions[0]?.tags).toEqual(['circles', 'area']);
  });

  it('caps the number of issues it reports', () => {
    const text = withChange(
      [['questions'], Array.from({ length: 120 }, (_, i) => ({ ref: `q${i}`, type: 'mcq' }))],
      [['quiz'], REMOVE],
      [['exam'], REMOVE],
    );
    const result = parseLessonPack(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.length).toBe(50);
  });
});

describe('kinds, covers and common mistakes (docs/adr/0112)', () => {
  const mistake = {
    wrong_md: '$2 + 3 \\times 4 = 20$',
    why_md: 'Multiply first.',
    right_md: '$2 + 12 = 14$',
  };

  it('reads a lesson as a one-topic lesson with no mistakes unless set', () => {
    const result = parseLessonPack(documentedExample());
    expect(result.ok && result.pack.lesson.kind).toBe('lesson');
    expect(result.ok && result.pack.lesson.mistakes).toEqual([]);
  });

  it('takes up to four common mistakes and refuses a fifth, a missing part or an extra field', () => {
    expect(
      issuePaths(
        withChange([
          ['lesson', 'mistakes'],
          [mistake, mistake, mistake, mistake],
        ]),
      ),
    ).toEqual([]);
    expect(issuePaths(withChange([['lesson', 'mistakes'], Array(5).fill(mistake)]))).toEqual([
      'lesson.mistakes',
    ]);
    expect(
      issuePaths(withChange([['lesson', 'mistakes'], [{ wrong_md: 'a', why_md: 'b' }]])),
    ).toEqual(['lesson.mistakes[0].right_md']);
    expect(
      issuePaths(withChange([['lesson', 'mistakes'], [{ ...mistake, note: 'x' }]])).length,
    ).toBeGreaterThan(0);
  });

  it('lets only a recap item cover lessons, by their content keys', () => {
    const keys = ['year-8/01-integers/l8-1-1a-factors'];
    const recapTitle: [Path, unknown] = [['lesson', 'title'], 'Recap: Factors'];
    expect(
      issuePaths(
        withChange([['lesson', 'kind'], 'recap'], recapTitle, [['lesson', 'covers'], keys]),
      ),
    ).toEqual([]);
    expect(issuePaths(withChange([['lesson', 'covers'], keys]))).toEqual(['lesson.covers']);
    expect(
      issuePaths(
        withChange([['lesson', 'kind'], 'recap'], recapTitle, [
          ['lesson', 'covers'],
          ['../etc/passwd'],
        ]),
      ),
    ).toEqual(['lesson.covers[0]']);
    expect(issuePaths(withChange([['lesson', 'kind'], 'review']))).toEqual(['lesson.kind']);
  });

  it('gives a recap item no common mistakes', () => {
    expect(
      issuePaths(
        withChange(
          [['lesson', 'kind'], 'recap'],
          [['lesson', 'title'], 'Recap: Factors'],
          [['lesson', 'mistakes'], [mistake]],
        ),
      ),
    ).toEqual(['lesson.mistakes']);
  });

  it('lets a recap item keep no questions, but not a lesson', () => {
    const recap = withChange(
      [['lesson', 'kind'], 'recap'],
      [['lesson', 'title'], 'Recap: Factors'],
      [['questions'], []],
      [['quiz'], REMOVE],
      [['exam'], REMOVE],
    );
    expect(issuePaths(recap)).toEqual([]);
    expect(
      issuePaths(withChange([['questions'], []], [['quiz'], REMOVE], [['exam'], REMOVE])),
    ).toEqual(['questions']);
  });

  it('refuses a recap item whose title does not start with "Recap: "', () => {
    expect(
      issuePaths(withChange([['lesson', 'kind'], 'recap'], [['lesson', 'title'], 'Factors'])),
    ).toEqual(['lesson.title']);
  });
});

describe('slots (docs/adr/0115)', () => {
  it('takes alternatives of equal marks in one slot', () => {
    const text = withChange([
      ['exam', 'questions'],
      [
        { ref: 'area-in-pi', slot: 1 },
        { ref: 'area-3sf', slot: 1 },
        { ref: 'radius-from-area', marks: 4 },
      ],
    ]);
    const result = parseLessonPack(text);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.pack.exam?.questions[0]?.slot).toBe(1);
  });

  it('refuses a slot whose alternatives carry different marks, and a slot out of range', () => {
    expect(
      issuePaths(
        withChange([
          ['exam', 'questions'],
          [
            { ref: 'area-in-pi', slot: 1 },
            { ref: 'radius-from-area', slot: 1 },
          ],
        ]),
      ),
    ).toEqual(['exam.questions']);
    expect(issuePaths(withChange([['quiz', 'questions', 0, 'slot'], 0]))).toEqual([
      'quiz.questions[0].slot',
    ]);
  });
});
