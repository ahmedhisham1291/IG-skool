// Answers are typed by pupils and marked inside Edge Functions, so no input may make the engine
// slow. These strings target patterns that backtrack; each must be marked quickly.

import { describe, expect, it } from 'vitest';
import { normaliseExact } from './exact.ts';
import { mark } from './mark.ts';
import { parseDecimal, parseFraction } from './numbers.ts';
import { MAX_ANSWER_LENGTH } from './schemas.ts';
import { normaliseUnit, splitTrailingUnit, unwrapTextCommands } from './text.ts';

const fill = (head: string, unit: string, tail = '') =>
  head +
  unit.repeat(Math.ceil((MAX_ANSWER_LENGTH - head.length - tail.length) / unit.length)) +
  tail;
const fit = (s: string) => s.slice(0, MAX_ANSWER_LENGTH);

const ATTACKS: Record<string, string> = {
  'text commands without a close': fit(fill('\\rm{{', '\\rm{{|')),
  'text commands with one late close': fit(fill('\\text{', '\\text{a', '}')),
  'spaces around a fraction': fit(fill('1', ' ', '/')),
  'zeros then a letter': fit(fill('1.', '0', 'x')),
  'zeros only': fit(fill('0.', '0')),
  'digit groups that never close': fit(fill('1', ',000', ',00')),
  'spaced digit groups': fit(fill('1', ' 000', ' 00x')),
  'times ten without an exponent': fit(fill('1', ' x 10 ^', '')),
  'numbers then junk': fit(fill('', '9', '?')),
  superscripts: fit(fill('x', '²⁻')),
  'deep brackets': fit(fill('', '(', 'x')),
  'many letters': fit(fill('', 'pisqrt')),
  'many minus signs': fit(fill('', '-', '1')),
  'many powers': fit(fill('x', '^x')),
  'many commands': fit(fill('', '\\frac{')),
  'many words before a point': fit(fill('', 'centre of ', '(1,2')),
  'many ands between coordinates': fit(fill('x = 1', ' and y')),
  'many spaces in a name': fit(fill('x', ' ', '= 1')),
  'one long name': fit(fill('', 'a', '=')),
  'unit-like tail': fit(fill('1', 'cm2', '?')),
};

const QUESTIONS = [
  [
    { type: 'numeric', marks: 1 },
    { value: 1, units: ['cm^2', '$'], sig_figs: 2 },
  ],
  [
    { type: 'numeric', marks: 1 },
    { value: 1, allow_fraction: true },
  ],
  [
    { type: 'exact', marks: 1 },
    { accepted: ['25pi', 'x = 2 or x = -3'], units: ['cm^2'] },
  ],
  [{ type: 'exact', marks: 1 }, { accepted: ['(1,2)', '1,2'] }],
] as const;

// Limits are generous on purpose. A linear scan takes a few milliseconds even on a busy CI
// machine, while a pattern that backtracks takes seconds on these inputs, so a wide limit still
// catches it. Limits close to the real time only made the test fail at random.
const MARK_LIMIT_MS = 100;
const HELPERS_LIMIT_MS = 1000;

/**
 * Median milliseconds of a few runs of `fn`, after one warm-up run. The median ignores a single
 * pause from garbage collection or a busy machine; a backtracking pattern is slow on every run.
 */
function typical(fn: () => void): number {
  fn();
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    fn();
    times.push(performance.now() - start);
  }
  return times.sort((a, b) => a - b)[2] as number;
}

describe('slow input', () => {
  it.each(Object.entries(ATTACKS))('marks %s quickly', (_, text) => {
    expect(text.length).toBeLessThanOrEqual(MAX_ANSWER_LENGTH);
    for (const [q, key] of QUESTIONS) {
      expect(typical(() => mark(q, key, { text }))).toBeLessThan(MARK_LIMIT_MS);
    }
  });

  // 200 times longer than any answer, so a pattern that is quadratic in the length would take
  // far longer than the limit here even though answers are capped.
  it.each(Object.entries(ATTACKS))('runs the helpers on %s quickly', (_, text) => {
    const big = text.repeat(200);
    expect(
      typical(() => {
        unwrapTextCommands(big);
        normaliseUnit(big);
        splitTrailingUnit(big, ['cm^2']);
        parseDecimal(text);
        parseFraction(text);
        normaliseExact(text);
      }),
    ).toBeLessThan(HELPERS_LIMIT_MS);
  });

  it('refuses an answer over the length limit without reading it', () => {
    const text = '\\rm{{|'.repeat(100_000);
    for (const [q, key] of QUESTIONS) {
      const result = mark(q, key, { text });
      expect(result).toMatchObject({ isCorrect: false, feedback: 'too_long', normalised: null });
    }
    expect(typical(() => mark(QUESTIONS[0][0], QUESTIONS[0][1], { text }))).toBeLessThan(
      MARK_LIMIT_MS,
    );
  });
});

describe('unwrapTextCommands', () => {
  it.each([
    ['\\text{cm}^2', 'cm^2'],
    ['\\mathrm {kg}', 'kg'],
    ['\\rm{m}\\rm{s}', 'ms'],
    ['\\text{cm', '\\text{cm'],
    ['\\textbf{cm}', '\\textbf{cm}'],
    ['cm', 'cm'],
  ])('%s → %s', (input, expected) => {
    expect(unwrapTextCommands(input)).toBe(expected);
  });
});
