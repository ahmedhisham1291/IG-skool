import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mark, type ExactKey, type NumericKey } from '../marking/index.ts';
import { questionHelp, wrongOptions, type HelpQuestion } from './index.ts';

const typed = (type: 'numeric' | 'exact', stem_md: string): HelpQuestion => ({
  question_id: 'q',
  type,
  stem_md,
  options: [],
});
const steps = (
  stem: string,
  solution: string,
  key: object,
  type: 'numeric' | 'exact' = 'numeric',
) => questionHelp(typed(type, stem), key, solution).steps;

describe('help from a worked solution', () => {
  it('gives how to begin, then the method with the answer left out', () => {
    const solution =
      'Add up every value: $4 + 8 = 12$.\n\nThere are $2$ values, so the mean is $12 \\div 2 = 6$. It is not $12$.';
    expect(steps('Find the mean of $4$ and $8$.', solution, { value: 6 })).toEqual([
      'Add up every value: $4 + 8 = 12$.',
      'Add up every value: $4 + 8 = 12$.\n\nThere are $2$ values, so the mean is $12 \\div 2 = {?}$',
    ]);
  });

  it('gives the words before the colon when the first line ends in the answer', () => {
    expect(
      steps('Find the perimeter.', 'Walk round and add every side: $5 + 7 = 12$. So **$12$ cm**.', {
        value: 12,
      }),
    ).toEqual(['Walk round and add every side.', 'Walk round and add every side: $5 + 7 = {?}$']);
  });

  it('closes braces and stars that it cuts', () => {
    expect(
      steps('How many?', 'Divide the total by the size: ${2250 \\div 3 = 750}$ ml.', {
        value: 750,
      }),
    ).toContain('Divide the total by the size: ${2250 \\div 3 = {?}}$');
    expect(steps('Which?', 'Then the greatest fall is **$9$**.', { value: 9 })).toEqual([
      'Then the greatest fall is ?',
    ]);
  });

  it('knows a fraction, a mixed number and a value before rounding', () => {
    const of = (text: string, value: number) =>
      steps('x', `Work it out step by step: $1 + 1 = ${text}$`, { value }).at(-1);
    expect(of('\\frac{1}{4}', 0.25)).toMatch(/= \{\?\}\$$/);
    expect(of('2\\frac{1}{2}', 2.5)).toMatch(/= \{\?\}\$$/);
    expect(of('3.1416', 3.14)).toMatch(/= \{\?\}\$$/);
  });

  it('never says an answer that the question shows too', () => {
    const help = steps('Is it $4$ or $9$?', 'Read the graph across: it reads $9$. So **$9$**.', {
      value: 9,
    });
    expect(help.join()).not.toContain('9');
  });

  it('cuts an exact answer', () => {
    const key = { accepted: ['x<=7', 'x\\le7'] };
    const help = steps(
      'Solve $5x \\le 35$.',
      'Divide both sides by $5$. It is positive, so the sign stays: $x \\le 7$.',
      key,
      'exact',
    );
    expect(help.at(-1)).toBe('Divide both sides by $5$. It is positive, so the sign stays: ?');
  });

  it('gives nothing when the answer is not found, comes first, or the key does not read', () => {
    expect(steps('x', 'A solution without its result.', { value: 6 })).toEqual([]);
    expect(steps('x', '$6$ is the answer.', { value: 6 })).toEqual([]);
    expect(steps('x', 'Add them up: $6$.', { nonsense: true })).toEqual([]);
  });
});

describe('help on multiple choice', () => {
  const q = (n: number): HelpQuestion => ({
    ...typed('numeric', 'x'),
    type: 'mcq',
    options: ['a', 'b', 'c', 'd'].slice(0, n),
  });

  it('leaves the right option and one wrong one, the same at every call', () => {
    const removed = wrongOptions(q(4), 'b');
    expect(removed).toHaveLength(2);
    expect(removed).not.toContain('b');
    expect(wrongOptions(q(4), 'b')).toEqual(removed);
    expect(wrongOptions(q(3), 'a')).toHaveLength(1);
  });

  it('takes nothing away from two options or for a key that fits no option', () => {
    expect(wrongOptions(q(2), 'a')).toEqual([]);
    expect(wrongOptions(q(4), 'z')).toEqual([]);
    expect(questionHelp(q(4), {}, 'x')).toEqual({ steps: [], removed: [] });
  });
});

describe('over every question of the lessons', () => {
  const CONTENT = new URL('../../../../content/', import.meta.url);
  type Typed = { ref: string; stem_md: string; solution_md: string } & (
    { type: 'numeric'; answer_key: NumericKey } | { type: 'exact'; answer_key: ExactKey }
  );
  const questions = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
    .filter((file) => /(?:^|\/)pack\.json$/.test(file))
    .sort()
    .flatMap((file) => {
      const { questions: all = [] } = JSON.parse(readFileSync(new URL(file, CONTENT), 'utf8')) as {
        questions?: (Typed | { type: 'mcq' })[];
      };
      return all.flatMap((q) => (q.type === 'mcq' ? [] : [{ ...q, file }]));
    });

  it('no help holds a formula that the marking takes for the answer', () => {
    const leaks: string[] = [];
    let helped = 0;
    for (const q of questions) {
      const last = steps(q.stem_md, q.solution_md, q.answer_key, q.type).at(-1);
      if (!last) continue;
      helped += 1;
      if ((last.match(/\$/g) ?? []).length % 2) leaks.push(`${q.file} ${q.ref}: an open formula`);
      for (const [, math = ''] of last.matchAll(/\$([^$]+)\$/g)) {
        // A calculation of the answer is the method; its result is not.
        const said = [math, math.slice(math.lastIndexOf('=') + 1)].map((m) => m.trim());
        for (const text of said)
          if (
            /^[-\d.,\s]+$/.test(text) &&
            mark({ type: q.type, marks: 1, stem_md: q.stem_md }, q.answer_key, { text })
              .isCorrect &&
            !('tolerance' in q.answer_key)
          )
            leaks.push(`${q.file} ${q.ref}: ${text}`);
      }
    }
    expect(leaks).toEqual([]);
    // Most typed questions have help; a change that loses it shows here.
    expect(helped / questions.length).toBeGreaterThan(0.85);
    // It reads every question with the marking engine, which takes some seconds.
  }, 60_000);
});
