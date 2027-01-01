// Checks the questions of a plain lab (docs/adr/0156) without the lab's own code: used by every
// lab.test.mjs. A sum in a question is read and worked out again, a solution is put back into its
// equation, and a gap is filled and both sides compared. What cannot be read that way must be worked
// out by the lab's test (`hand`), so that no answer goes in unchecked.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { labProblems } from './labs.mjs';

export function readLab(url) {
  const html = readFileSync(url, 'utf8');
  const found = /Kit\.data\((\{[\s\S]*?\})\);\n/.exec(html);
  assert.ok(found, 'the lab has its data');
  return { html, data: new Function(`return ${found[1]}`)() };
}

/** A step's own tasks have a text too, but nothing to type or choose. */
const isQuestion = (t) =>
  Boolean(t.options || t.range || (t.parts && !t.parts.some(Array.isArray)));

/** Every question of the lab, with its place: "practice 3". */
export function questions(data) {
  return Object.entries(data).flatMap(([name, list]) =>
    Array.isArray(list) && list[0]?.q && isQuestion(list[0])
      ? list.map((q, i) => ({ ...q, place: `${name} ${i + 1}` }))
      : [],
  );
}
export const slotsOf = (q) =>
  (q.parts ?? [])
    .filter((p) => typeof p !== 'string')
    .map((p) => (typeof p === 'number' ? p : p.v));

const ALLOWED = /^[\d\s.+\-*/()=;ABC]*$/;
/** A sum as a kid reads it, worked out; undefined when it is not a plain sum. */
export function value(text) {
  // A list of numbers is not a sum.
  if (/\d, /.test(text)) return undefined;
  const js = text
    .replaceAll('\u2009', '')
    .replaceAll(/(\d) (?=\d{3}\b)/g, '$1')
    .replaceAll('−', '-')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll(/(\d+)\[\[([^[\]/]+)\/([^[\]]+)\]\]/g, '($1+($2)/($3))')
    .replaceAll(/\[\[([^[\]/]+)\/([^[\]]+)\]\]/g, '(($1)/($2))')
    .replaceAll(/√\(([^()]*)\)|√(\d+)/g, (_, a, b) => `A(${a ?? b})`)
    .replaceAll(/∛\(([^()]*)\)|∛(\d+)/g, (_, a, b) => `B(${a ?? b})`)
    // -5^{2} squares only the 5; (-5)^{2} squares it all.
    .replaceAll(/(\([^()]*\)|[\d.]+)\^\{([^{}]*)\}/g, 'C($1,$2)')
    .replaceAll(/(\([^()]*C\([^()]*\)\))\^\{([^{}]*)\}/g, 'C($1,$2)');
  if (!ALLOWED.test(js.replaceAll(',', '')) || !/\d/.test(js) || js.includes('=')) return undefined;
  try {
    const out = new Function(
      'A',
      'B',
      'C',
      `return ${js.replaceAll(/(^|[^\d)\s])\s*-\s*-/g, '$1- -').replaceAll('--', '- -')}`,
    )(
      Math.sqrt,
      (v) => Math.round(Math.cbrt(v) * 1e9) / 1e9,
      (a, b) => a ** b,
    );
    return Number.isFinite(out) ? out : undefined;
  } catch {
    return undefined;
  }
}
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** Both sides of an equation, or of a chain of them, are equal; undefined when it cannot be read. */
export function holds(text) {
  const sides = text.split('=').map((s) => value(s.trim()));
  if (sides.length < 2 || sides.includes(undefined)) return undefined;
  return sides.every((v) => near(v, sides[0]));
}
const written = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));

/** Whether the right answer checks by itself: true, false, or undefined when it cannot tell. */
export function checksItself(q) {
  const want = slotsOf(q);
  if (!want.length) return undefined;
  if (/estimate/i.test(q.q)) return undefined;
  const letter = /\*([a-z])\*/.exec(q.eq ?? '')?.[0];
  const letters = new Set(q.eq?.match(/\*[a-z]\*/g));
  if (letters.size === 1 && /=/.test(q.eq)) {
    return want.every((v) => holds(q.eq.replaceAll(letter, written(v))) === true);
  }
  // The answer filled into its own line: "54 = 3 × " and 18, or 2^{4} × 3^{3}.
  let i = -1;
  const filled = q.parts
    .map((p, k) => {
      if (typeof p === 'string') return p;
      i += 1;
      // Two gaps that make a fraction.
      if (p.low) return `/${want[i]}]]`;
      if (q.parts[k + 1]?.low) return `[[${want[i]}`;
      return p.up ? `^{${want[i]}}` : `${want[i]}`.replace('-', '−');
    })
    .join('');
  const lines = filled.split(/, | and |\n| {2,}/).filter((s) => s.includes('='));
  const read = lines.map((s) => holds(s));
  if (read.length && !read.includes(undefined)) return read.every(Boolean);
  // A sum with a gap: 6^{?} × 6^{4} = 6^{9}.
  if (q.eq?.includes('?') && want.length === 1) return holds(q.eq.replace('?', String(want[0])));
  const sum = q.eq ? value(q.eq) : undefined;
  if (sum !== undefined && q.parts.every((p) => typeof p !== 'string' || !/=/.test(p))) {
    const mine = value(filled);
    if (mine !== undefined) return near(sum, mine);
  }
  return undefined;
}

const PIC = {
  bars: (o) => {
    const sets = Array.isArray(o.v[0]) ? o.v : [o.v];
    const n = o.edges ? o.edges.length - 1 : o.names.length;
    const tops = o.stack ? sets[0].map((_, i) => sets.reduce((t, s) => t + s[i], 0)) : sets.flat();
    return sets.every((s) => s.length === n) && tops.every((v) => v >= (o.min ?? 0) && v <= o.max);
  },
  lines: (o) => {
    const sets = Array.isArray(o.v[0]) ? o.v : [o.v];
    return sets.every(
      (s) => s.length === o.names.length && s.every((v) => v >= (o.min ?? 0) && v <= o.max),
    );
  },
  pies: (o) =>
    o.pies.every((p) => p.parts.reduce((t, s) => t + s[1], 0) === (o.unit === '%' ? 100 : 360)),
  stem: (o) => o.rows.every((r, i) => !i || r[0] === o.rows[i - 1][0] + 1),
  table: (rows) => rows.every((r) => r.length === rows[0].length),
};
/** A drawing says what it can say: a pie is full, a bar is inside its axis, a table has no hole. */
export function soundPicture(pic) {
  return !pic || !PIC[pic[0]] || PIC[pic[0]](pic[1]);
}
/** The values of a stem-and-leaf picture, read with its key. */
export function leaves(pic) {
  const { rows, key } = pic[1];
  const one = parseFloat(key[2]) / (key[0] * 10 + key[1]);
  return rows.flatMap(([s, l]) => l.map((x) => Math.round((s * 10 + x) * one * 100) / 100));
}
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const mean = (list) => Math.round((sum(list) / list.length) * 1e6) / 1e6;
export const range = (list) => Math.round((Math.max(...list) - Math.min(...list)) * 1e6) / 1e6;
export function median(list) {
  const s = [...list].sort((a, b) => a - b);
  const h = (s.length - 1) / 2;
  return Math.round(((s[Math.floor(h)] + s[Math.ceil(h)]) / 2) * 1e6) / 1e6;
}
/** Every value that comes most often; none when all come equally often. */
export function modes(list) {
  const n = (v) => list.filter((x) => x === v).length;
  const top = Math.max(...list.map(n));
  return top === 1 ? [] : [...new Set(list.filter((v) => n(v) === top))];
}
/** The numbers of a line of text. */
export const numbers = (text) =>
  (text.replaceAll('−', '-').match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

/**
 * True when nothing on the screen says which value goes in which box: "[8] cm, [10] cm, [6] cm".
 * A kid may then type them in any order (owner's rule, 30 Dec 2026). A name, a number, a colon, a
 * bracket or another unit next to a box gives it its own place, and so does the line of a fraction.
 */
export function namelessBoxes(parts) {
  const texts = [''];
  for (const p of parts) {
    if (typeof p === 'string') texts[texts.length - 1] += p;
    else if (p.up || p.low) return false;
    else texts.push('');
  }
  if (texts.length < 3) return false;
  const bare = (t) => t.replace(/\b(and|or)\b|[,+×\s]/g, '');
  const unit = bare(texts.at(-1).split('=')[0]);
  return texts.slice(1, -1).every((t) => bare(t) === unit);
}

/** "25, [ ], [ ]" in a question about terms: the terms that are written give each box its place. */
const inSequence = (q) =>
  /\b(terms?|sequence)\b/.test(q.q) &&
  (/^−?\d.*, $/.test(q.parts[0]) || /^, −?\d/.test(q.parts.at(-1)));

/** A number as it is typed: 0.000001, never 1e-6. */
const padText = (v) => (String(v).includes('e') ? v.toFixed(20).replace(/0+$/, '') : String(v));

/**
 * hand: { 'practice 3': [18] } for numbers, 'the text' for one right option, or a function that says
 * for the text of a tile whether it belongs. Returns the places it checked by reading.
 */
export function checkLab(url, hand = {}) {
  const { html, data } = readLab(url);
  assert.deepEqual(labProblems(html), []);
  const left = new Set(Object.keys(hand));
  const open = [];
  for (const q of questions(data)) {
    const at = `${q.place}: ${q.q}`;
    assert.ok(q.hint && q.ok, `${at} has a hint and an ending`);
    assert.ok(soundPicture(q.pic), `${at}: the drawing is possible`);
    const mine = hand[q.place];
    left.delete(q.place);
    if (q.parts) {
      assert.ok(
        q.any || inSequence(q) || !namelessBoxes(q.parts),
        `${at}: boxes without names pass in any order (any: true)`,
      );
      const want = slotsOf(q);
      const order = q.any ? (v) => [...v].sort((a, b) => a - b) : (v) => v;
      for (const [wrong] of q.why ?? []) {
        assert.equal(wrong.length, want.length, `${at}: a mistake fills every gap`);
        assert.ok(!q.neg || wrong.every(Number.isInteger), `${at}: ${wrong} can be typed`);
        assert.ok(q.neg || wrong.every((v) => v >= 0), `${at}: ${wrong} can be typed`);
        // The number pad takes 8 signs.
        for (const v of wrong) assert.ok(padText(v).length <= 8, `${at}: ${v} fits the pad`);
        assert.notDeepEqual(order(wrong), order(want), `${at}: a mistake is not the answer`);
      }
      for (const v of want) {
        assert.ok(padText(v).length <= 8, `${at}: ${v} fits the pad`);
        assert.ok(v >= 0 || q.neg, `${at}: the pad has a minus`);
        assert.ok(Number.isInteger(v) || !q.neg, `${at}: the pad has a point`);
      }
      const typed = q.parts.filter((p) => typeof p !== 'string');
      typed.forEach((p, i) => {
        if (p.low) assert.equal(hcf(p.v, want[i - 1]), 1, `${at}: the simplest form`);
      });
      const self = checksItself(q);
      assert.notEqual(self, false, `${at}: ${want} is wrong`);
      if (mine)
        assert.deepEqual(order(want), order(typeof mine === 'function' ? mine(q) : mine), at);
      else if (self === undefined) open.push(at);
      continue;
    }
    const texts = q.range
      ? Array.from({ length: q.range[1] - q.range[0] + 1 }, (_, i) => String(q.range[0] + i))
      : q.options;
    assert.equal(new Set(texts).size, texts.length, `${at}: no option comes twice`);
    if (Array.isArray(q.a)) {
      const right = q.a.map(String);
      for (const t of [...right, ...Object.keys(q.why ?? {})])
        assert.ok(texts.includes(t), `${at}: ${t} is a tile`);
      for (const t of Object.keys(q.why ?? {})) assert.ok(!right.includes(t), `${at}: ${t}`);
      if (typeof mine === 'function')
        assert.deepEqual(
          right,
          texts.filter((t) => mine(t)),
          at,
        );
      else open.push(at);
    } else {
      assert.equal(q.why.length, texts.length, `${at}: every option has its reason`);
      texts.forEach((_, i) => assert.equal(q.why[i] === '', i === q.a, `${at}: reason ${i + 1}`));
      if (typeof mine === 'string') assert.equal(texts[q.a], mine, at);
      else open.push(at);
    }
  }
  assert.deepEqual([...left], [], 'every place in hand is a question');
  // A kid must not find the right option by its place alone.
  const places = questions(data).flatMap((q) => (q.options && Number.isInteger(q.a) ? [q.a] : []));
  assert.ok(
    places.length < 3 || new Set(places).size > 1,
    'the right options stand in different places',
  );
  assert.deepEqual(open, [], 'every answer is checked');
  return data;
}

/* ---- Small number facts, worked out the long way, for the tests ---- */
export const upTo = (n, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => from + i);
export const factors = (n) => upTo(n).filter((d) => n % d === 0);
export const isPrime = (n) => factors(n).length === 2;
export const hcf = (...list) =>
  Math.max(...factors(list[0]).filter((d) => list.every((n) => n % d === 0)));
export const lcm = (...list) => {
  let m = Math.max(...list);
  while (list.some((n) => m % n)) m += 1;
  return m;
};
