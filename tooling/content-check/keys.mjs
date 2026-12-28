// Key rules of the content check (review 21 Dec): no floating-point noise and whole money units.
// check.mjs calls `keyRuleProblems` for each pack and unit test and `noiseInText` for each caption.
//
// - Floating-point noise: a decimal of more than NOISE_MIN_DIGITS places that lies within NEAR of
//   a decimal of at most SHORT_DIGITS places is what a computer printed for a short decimal
//   (15.600000000000001 for 15.6). It is refused in every text a kid reads (notes, stems,
//   options, solutions, mistakes, titles and captions), in a key and in the answer checks
//   beside it. A calculator display (0.4444444444), a recurring value
//   (0.7777777777777778 for 7/9) and a multiple of π (23.24778563656447) are far from any short
//   decimal and stay accepted.
// - Money: a key that lists any money unit lists every one of MONEY_UNITS (course-rules.ts), so
//   "3000 pounds", "£3000" and "3000 LE" are all marked right. A key that also lists `lb` means
//   pounds as a weight and is not a money key.
// - Differences: a question that asks "how many more" lists that word in `comparatives`
//   (difference.mjs, docs/adr/0119).
// - Counted things: a question that asks "how many songs" takes the number with that word
//   (counted.mjs).

import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import { MONEY_UNITS } from '../../packages/shared/src/lesson-pack/course-rules.ts';
import { normaliseUnit } from '../../packages/shared/src/marking/text.ts';
import { countedProblems } from './counted.mjs';
import { differenceProblems } from './difference.mjs';

/** Places a short decimal has at most. */
export const SHORT_DIGITS = 6;
/** How near a short decimal noise lies (more for a value above 1000, as a double's step grows). */
export const NEAR = 1e-9;
/** Places a decimal needs before it can be noise. */
export const NOISE_MIN_DIGITS = 9;

const DECIMAL = /\d+\.\d+/g;

/** True when this decimal literal is a short decimal with binary noise in its tail. */
export function isNoise(literal) {
  const places = literal.split('.')[1]?.length ?? 0;
  if (places <= NOISE_MIN_DIGITS) return false;
  const x = Number(literal);
  if (!Number.isFinite(x)) return false;
  const short = Number(x.toFixed(SHORT_DIGITS));
  return short !== x && Math.abs(x - short) <= Math.max(NEAR, Math.abs(x) * 1e-12);
}

/** The noisy decimals written in a text, in order. */
export function noiseInText(text) {
  return (String(text ?? '').match(DECIMAL) ?? []).filter(isNoise);
}

/** Every noisy number in a key: its numeric values and the decimals in its strings. */
export function noiseInKey(key) {
  if (typeof key === 'number') return isNoise(String(key)) ? [String(key)] : [];
  if (typeof key === 'string') return noiseInText(key);
  if (Array.isArray(key)) return key.flatMap(noiseInKey);
  if (key && typeof key === 'object') return Object.values(key).flatMap(noiseInKey);
  return [];
}

const MONEY = new Set(MONEY_UNITS.map(normaliseUnit));

/** The money units a key's `units` leave out; empty when it is not a money key or lists them all. */
export function missingMoneyUnits(units) {
  if (!Array.isArray(units)) return [];
  const listed = new Set(units.map((u) => normaliseUnit(String(u))));
  if (listed.has('lb') || ![...listed].some((u) => MONEY.has(u))) return [];
  return MONEY_UNITS.filter((u) => !listed.has(normaliseUnit(u)));
}

/**
 * The key-rule problems of one pack or unit test: `texts` are its [field, text] pairs a kid reads
 * (check.mjs's `packTexts` or `unitTestTexts`), `checks` its answer-checks.json (or {}).
 */
export function keyRuleProblems(parsed, checks, texts) {
  const problems = [];
  const noisy = (where, found) => {
    if (found.length > 0)
      problems.push(
        `${where}: floating-point noise (${found.join(', ')}): write the short decimal`,
      );
  };
  for (const [field, text] of texts) noisy(field, noiseInText(text));
  for (const q of parsed.questions ?? []) {
    noisy(`${q.ref}.answer_key`, noiseInKey(q.answer_key));
    const missing = missingMoneyUnits(q.answer_key?.units);
    if (missing.length > 0)
      problems.push(
        `${q.ref}.answer_key.units: a money key lists every money unit; add ${missing.map((u) => `"${u}"`).join(', ')}`,
      );
    problems.push(...differenceProblems(q), ...countedProblems(q));
  }
  for (const [ref, lists] of Object.entries(checks ?? {}))
    for (const side of ['right', 'wrong'])
      noisy(`answer checks ${ref}.${side}`, noiseInKey(lists?.[side] ?? []));
  return problems;
}

/** The answer checks beside a pack.json or a unit-test.json, or {} when there are none. */
export function checksBeside(file) {
  const name = basename(file) === 'unit-test.json' ? 'unit-test-checks.json' : 'answer-checks.json';
  const path = join(dirname(file), name);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}
