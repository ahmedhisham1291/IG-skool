// Works out the algebra written in a plain lab, for its number test (docs/LAB_GUIDE.md, section 5): the
// text signs of the kit are read as maths, and an answer is proved by putting numbers in for the letters.
import assert from 'node:assert/strict';

import { slotsOf } from './plain-check.mjs';

// The value of a text such as 3(*x* + 2) or [[*ab*/2]] for letters { x: 4 }. Two letters are multiplied.
export function calc(text, letters = {}) {
  let t = String(text).replace(/[\s\u00a0]/g, '');
  // 3[[2/3]] with numbers only is a mixed number, not a product.
  t = t.replace(/(\d+)\[\[(\d+)\/(\d+)\]\]/g, '($1+$2/$3)');
  while (/\[\[[^[\]]*\]\]/.test(t)) t = t.replace(/\[\[([^[\]/]*)\/([^[\]]*)\]\]/g, '(($1)/($2))');
  t = t
    .replace(/\*([a-zA-Z]+)\*/g, '$1')
    .replace(/\^\{([^}]*)\}/g, '^($1)')
    .replace(/²/g, '^(2)')
    .replace(/³/g, '^(3)')
    .replace(/½/g, '(1/2)')
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/');
  const list = t.match(/\d+(?:\.\d+)?|[a-zA-Z]|[-+*/^()√∛]/g) ?? [];
  assert.equal(list.join(''), t, `cannot read ${text}`);
  let i = 0;
  const sum = () => {
    let v = product();
    while (list[i] === '+' || list[i] === '-')
      v = list[i++] === '+' ? v + product() : v - product();
    return v;
  };
  const product = () => {
    let v = signed();
    while (i < list.length && !'+-)'.includes(list[i])) {
      if (list[i] === '*') v *= (i++, signed());
      else if (list[i] === '/') v /= (i++, signed());
      else v *= power();
    }
    return v;
  };
  const signed = () => (list[i] === '-' ? (i++, -signed()) : power());
  const power = () => {
    const v = one();
    return list[i] === '^' ? (i++, v ** one()) : v;
  };
  const one = () => {
    const a = list[i++];
    if (a === '(') {
      const v = sum();
      assert.equal(list[i++], ')', `a bracket is open in ${text}`);
      return v;
    }
    if (a === '√') return Math.sqrt(one());
    if (a === '∛') return Math.cbrt(one());
    if (/^\d/.test(a ?? '')) return Number(a);
    assert.ok(a in letters, `${text}: no value for ${a}`);
    return letters[a];
  };
  const v = sum();
  assert.equal(i, list.length, `cannot read ${text}`);
  return v;
}

const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
/** Three sets of values for all letters, none of them special. */
const SETS = [1, 2, 3].map((k) =>
  Object.fromEntries(
    [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l, i) => [
      l,
      1.3 + ((i * 37 * k + 11 * k) % 83) / 17,
    ]),
  ),
);
/** Do two expressions have the same value, whatever the letters are? */
export const same = (a, b) => SETS.every((s) => near(calc(a, s), calc(b, s)));
/** Is an equation, or a chain with <, >, ≤, ≥, true for these letters? */
export function holdsAt(text, letters = {}) {
  const [parts, signs] = [text.split(/[=<>≤≥]/), text.match(/[=<>≤≥]/g) ?? []];
  assert.ok(signs.length, `${text} says nothing`);
  const v = parts.map((p) => calc(p, letters));
  return signs.every((s, i) => {
    const [a, b] = [v[i], v[i + 1]];
    if (near(a, b)) return '=≤≥'.includes(s);
    return s === '=' ? false : a < b ? '<≤'.includes(s) : '>≥'.includes(s);
  });
}
/** The answers of a question written into its gaps, line by line. */
export function filled(q) {
  const want = slotsOf(q);
  let i = 0;
  return q.parts
    .map((p) => {
      if (typeof p === 'string') return p;
      const v = String(want[i++]).replace('-', '−');
      return p.up ? `^{${v}}` : v;
    })
    .join('')
    .split('\n');
}
/** { x: 4, y: -2 } from "*x* = 4 and *y* = −2". */
const given = (text) =>
  Object.fromEntries(
    [...text.matchAll(/\*([a-zA-Z])\* = (−?[\d.]+)/g)].map((m) => [m[1], calc(m[2])]),
  );
/**
 * The answer of a question that says all it needs, proved from its words: "Expand ...", "Expand and
 * simplify ...", "Factorise ...", "Solve ...", "Work out ...", "Find ... when ...". Gives the answer back, for `hand`.
 */
export function proved(q) {
  const lines = filled(q);
  const [, make] = /^(?:Expand and simplify|Expand|Factorise) (.+)\.$/.exec(q.q) ?? [];
  if (make) {
    for (const l of lines) assert.ok(same(make, l.replace(/^= /, '')), `${q.q} is not ${l}`);
    return slotsOf(q);
  }
  const [, eq] = /^Solve (.+?)(?: by .*| step by step)?\.$/.exec(q.q) ?? [];
  if (eq) {
    const at = given(lines.at(-1));
    for (const l of [eq, ...lines]) assert.ok(holdsAt(l, at), `${q.q}: ${l}`);
    return slotsOf(q);
  }
  const [, sum] = /^Work out ([^a-zA-Z*]+)\.(?= |$)/.exec(q.q) ?? [];
  if (sum) {
    for (const l of lines.filter((s) => s.includes('='))) assert.ok(holdsAt(l), `${q.q}: ${l}`);
    assert.ok(near(calc(sum), slotsOf(q).at(-1)), q.q);
    return slotsOf(q);
  }
  const [, what, when] = /^Find (.+) when (.+)\.$/.exec(q.q) ?? [];
  assert.ok(what, `cannot prove: ${q.q}`);
  const at = given(when);
  for (const l of lines.filter((s) => s.includes('='))) assert.ok(holdsAt(l, at), `${q.q}: ${l}`);
  assert.ok(near(calc(what, at), slotsOf(q).at(-1)), q.q);
  return slotsOf(q);
}
/** Only the right option means the same as `meaning`; `also`: others mean it too, but are not finished. */
export function onlyOne(q, meaning, also = []) {
  q.options.forEach((o, i) =>
    assert.equal(same(o, meaning), i === q.a || also.includes(o), `${q.q}: ${o}`),
  );
}
/** Only the right option is true for these letters. */
export function onlyTrue(q, letters) {
  q.options.forEach((o, i) => assert.equal(holdsAt(o, letters), i === q.a, `${q.q}: ${o}`));
}
/** Two inequalities in one letter are true for the same numbers, tried in quarters around their ends. */
export function sameRange(a, b, letter) {
  const truth = (t, v) => t.split(' and ').every((s) => holdsAt(s, { [letter]: v }));
  for (let v = -60; v <= 60; v += 0.25) if (truth(a, v) !== truth(b, v)) return false;
  return true;
}
/** What a number line shows, as text: "*x* > 3", or several joined with "and". */
export function lineSays(o, letter) {
  const sign = (e) => (e.dir > 0 ? (e.in ? '≥' : '>') : e.in ? '≤' : '<');
  const ends =
    o.seg?.hi !== undefined
      ? [
          { at: o.seg.lo, in: o.seg.loIn, dir: 1 },
          { at: o.seg.hi, in: o.seg.hiIn, dir: -1 },
        ]
      : (o.ends ?? o.rays);
  return ends.map((e) => `*${letter}* ${sign(e)} ${String(e.at).replace('-', '−')}`).join(' and ');
}
