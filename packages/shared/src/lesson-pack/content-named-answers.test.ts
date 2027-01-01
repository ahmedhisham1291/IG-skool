// Every exact key under content/ against answers written with a name (docs/adr/0139): the forms
// accepted stay accepted, a name before one is accepted too, and what was refused stays refused.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { type ExactKey, mark } from '../marking/index.ts';
import { answerChecksSchema } from './key-check.ts';

const CONTENT = new URL('../../../../content/', import.meta.url);

/** A key with its question's text, which the engine reads for the form asked (docs/adr/0145). */
type AskedKey = ExactKey & { stem_md?: string };

interface Keyed {
  where: string;
  key: AskedKey;
  right: string[];
  wrong: string[];
}

interface RawQuestion {
  ref: string;
  type: string;
  stem_md: string;
  answer_key: ExactKey;
}

function exactKeys(): Keyed[] {
  return readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
    .filter((file) => /(?:^|\/)(?:pack|unit-test)\.json$/.test(file))
    .sort()
    .flatMap((file) => {
      const url = new URL(file, CONTENT);
      const beside = file.endsWith('unit-test.json') ? 'unit-test-checks' : 'answer-checks';
      const checksUrl = new URL(`${beside}.json`, url);
      const checks = existsSync(checksUrl)
        ? answerChecksSchema.parse(JSON.parse(readFileSync(checksUrl, 'utf8')))
        : {};
      const parsed = JSON.parse(readFileSync(url, 'utf8')) as { questions?: RawQuestion[] };
      return (parsed.questions ?? [])
        .filter((q) => q.type === 'exact')
        .map((q) => ({
          where: `${file} ${q.ref}`,
          key: { ...q.answer_key, stem_md: q.stem_md },
          right: [...q.answer_key.accepted, ...(checks[q.ref]?.right ?? [])],
          wrong: checks[q.ref]?.wrong ?? [],
        }));
    });
}

const KEYS = exactKeys();
const verdict = ({ stem_md, ...key }: AskedKey, text: string) =>
  mark({ type: 'exact', marks: 1, stem_md }, key, { text });
const isRight = (key: AskedKey, text: string) => verdict(key, text).isCorrect;
/** The forms a name may stand before: not an equation, an inequality or a point with its label. */
const NAMED_ALREADY = /[=<>≤≥⩽⩾]|\\[lg]eq?(?![a-z])|^\p{L}[\p{L} '’′]*[(:]/u;
const nameable = (texts: string[]) => texts.filter((t) => !NAMED_ALREADY.test(t));
const isPointForm = (text: string) => /^\([^()]*,[^()]*\)$/.test(text);
const POINTS = KEYS.filter(({ key }) => key.accepted.some(isPointForm));

// `O` names nothing in content/, so it never stands in its own value.
const NAMES = ['O = ', 'O=', 'answer = ', 'Volume  =  ', 'scale factor = ', 'O_1 = ', 'θ = '];
const LABELS = ['O', 'O ', "O'", 'O’ = ', 'O: ', 'centre ', 'Centre = ', 'centre of rotation '];

/** Every failing `question: text` of a check over all keys, so that one run shows them all. */
function failures(keys: Keyed[], find: (k: Keyed) => string[]): string[] {
  return keys.flatMap((k) => find(k).map((text) => `${k.where}: ${text}`));
}

/**
 * The keys in equal parts, each a test of its own: every key is marked tens of times, which takes a
 * minute in all on a busy CI machine, and the time limit holds for one test.
 */
const PARTS = Array.from(
  { length: 10 },
  (_, part) => [part + 1, KEYS.filter((_key, i) => i % 10 === part)] as const,
);

describe('exact keys in content/ and answers with a name', { timeout: 60_000 }, () => {
  it('has keys and points to check', () => {
    expect(KEYS.length).toBeGreaterThan(600);
    expect(PARTS.flatMap(([, keys]) => keys)).toHaveLength(KEYS.length);
    expect(POINTS.length).toBeGreaterThan(200);
  });

  it('accepts each accepted form and each right answer as typed', () => {
    expect(failures(KEYS, (k) => k.right.filter((text) => !isRight(k.key, text)))).toEqual([]);
  });

  it.each(PARTS)('accepts a name and = before each of them, part %i', (_part, keys) => {
    const missed = failures(keys, (k) =>
      nameable(k.right)
        .flatMap((text) => NAMES.map((name) => name + text))
        .filter((text) => !isRight(k.key, text)),
    );
    expect(missed).toEqual([]);
  });

  it('accepts a label before each point, and x = …, y = …', () => {
    const missed = failures(POINTS, (k) =>
      k.right.filter(isPointForm).flatMap((point) => {
        const [x, y] = point.slice(1, -1).split(',') as [string, string];
        const typed = [...LABELS.map((label) => label + point), `x = ${x}, y = ${y}`];
        return typed.filter((text) => !isRight(k.key, text));
      }),
    );
    expect(missed).toEqual([]);
  });

  it.each(PARTS)('refuses each wrong answer, also with a name, part %i', (_part, keys) => {
    const leaked = failures(keys, (k) =>
      k.wrong
        .flatMap((text) => ['', ...NAMES, ...LABELS].map((before) => before + text))
        .filter((text) => isRight(k.key, text)),
    );
    expect(leaked).toEqual([]);
  });

  it.each(PARTS)('refuses other shapes around a right answer, part %i', (_part, keys) => {
    const leaked = failures(keys, (k) =>
      nameable(k.right)
        .flatMap((t) => [
          `not ${t}`,
          `2Z = ${t}`,
          `O² = ${t}`,
          `O = N = ${t}`,
          `${t} = O`,
          `O < ${t}`,
        ])
        .filter((text) => isRight(k.key, text)),
    );
    expect(leaked).toEqual([]);
  });

  it('answers a well-formed wrong point with incorrect, with and without a label', () => {
    const number = fc.oneof(
      fc.integer({ min: -99, max: 99 }).map(String),
      fc.constantFrom('2.5', '−3', '1/2', '-1 1/2', '½', '٧'),
    );
    fc.assert(
      fc.property(
        fc.constantFrom(...POINTS),
        fc.constantFrom('', ...LABELS),
        number,
        number,
        fc.constantFrom(',', ', ', '، '),
        (k, label, x, y, comma) => {
          const point = `(${x}${comma}${y})`;
          const { isCorrect, feedback } = verdict(k.key, label + point);
          expect(feedback).toBe(isCorrect ? 'correct' : 'incorrect');
          expect(isCorrect).toBe(isRight(k.key, point));
        },
      ),
      { numRuns: 2000 },
    );
  });

  it('a name never changes the verdict of a value', () => {
    const value = fc.oneof(
      fc.constantFrom(...KEYS.flatMap((k) => nameable(k.right))),
      fc.integer({ min: -200, max: 200 }).map((n) => `${n}π`),
      fc.string({ maxLength: 12 }).filter((s) => !/[=<>≤≥⩽⩾:\\]/.test(s) && s.trim() !== ''),
    );
    const bare = KEYS.filter(({ key }) => nameable(key.accepted).length > 0);
    fc.assert(
      fc.property(fc.constantFrom(...bare), fc.constantFrom(...NAMES), value, (k, name, text) => {
        // Compared with the spaces of the text joined, as the name reader joins them.
        expect(isRight(k.key, name + text)).toBe(isRight(k.key, text.replace(/\s+/g, ' ').trim()));
      }),
      { numRuns: 5000 },
    );
  });
});
