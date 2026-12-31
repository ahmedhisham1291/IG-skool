// Exact fractions for the tests of plain labs (docs/adr/0156): a sum as a kid reads it, with [[3/4]], 1[[1/2]],
// decimals, recurring digits (U+0307), powers and brackets, worked out as a fraction [top, bottom], never as a decimal.
import assert from 'node:assert/strict';

export const hcf = (a, b) => (b ? hcf(b, a % b) : Math.abs(a));
export const simple = ([n, d]) => {
  assert.ok(Number.isInteger(n) && Number.isInteger(d) && d !== 0, `${n}/${d}`);
  const h = hcf(n, d) * Math.sign(d);
  return [n / h, d / h];
};
const plus = ([a, b], [c, d]) => simple([a * d + c * b, b * d]);
const times = ([a, b], [c, d]) => simple([a * c, b * d]);

/** A decimal as a fraction: 0.35, and with dots 0.05̇ = 5/90 and 0.6̇3̇ = 63/99. */
export function decimal(text) {
  const [whole, places = ''] = text.split('.');
  const digits = places.replaceAll('\u0307', '');
  const at = [...places.matchAll(/\u0307/g)].map((m, i) => m.index - i - 1);
  if (!at.length) return simple([Number(whole + digits), 10 ** digits.length]);
  const fixed = digits.slice(0, at[0]);
  const block = digits.slice(at[0], at.at(-1) + 1);
  assert.equal(fixed + block, digits, text);
  const below = (10 ** block.length - 1) * 10 ** fixed.length;
  return plus(simple([Number(whole + fixed), 10 ** fixed.length]), [Number(block), below]);
}

/** The value of a sum, as a fraction in its simplest form. */
export function solve(text) {
  const tokens = text.match(
    /\d+\[\[\d+\/\d+\]\]|\[\[\d+\/\d+\]\]|\d+(?:\.(?:\d\u0307?)+)?|\^\{\d+\}|[()+−×÷]/g,
  );
  assert.equal(tokens.join(''), text.replaceAll(' ', ''), `${text} can be read`);
  const take = (...signs) => (signs.includes(tokens[0]) ? tokens.shift() : undefined);
  const atom = () => {
    if (take('(')) {
      const v = sum();
      assert.ok(take(')'), text);
      return v;
    }
    const t = tokens.shift();
    const f = /^(\d*)\[\[(\d+)\/(\d+)\]\]$/.exec(t);
    return f ? plus([Number(f[1]), 1], [Number(f[2]), Number(f[3])]) : decimal(t);
  };
  const power = () => {
    const v = atom();
    const p = /^\^\{(\d+)\}$/.exec(tokens[0] ?? '');
    if (!p) return v;
    tokens.shift();
    return simple([v[0] ** Number(p[1]), v[1] ** Number(p[1])]);
  };
  const product = () => {
    let v = power();
    for (let s = take('×', '÷'); s; s = take('×', '÷')) {
      const w = power();
      v = times(v, s === '×' ? w : [w[1], w[0]]);
    }
    return v;
  };
  const sum = () => {
    let v = product();
    for (let s = take('+', '−'); s; s = take('+', '−')) {
      const w = product();
      v = plus(v, s === '+' ? w : [-w[0], w[1]]);
    }
    return v;
  };
  const v = sum();
  assert.deepEqual(tokens, [], `${text} is read to its end`);
  return v;
}

/** The numbers a kid types for a value: a fraction, a mixed number, or one number. */
export const asFraction = (text) => solve(text);
export const asMixed = (text) => {
  const [n, d] = solve(text);
  return [Math.floor(n / d), n % d, d];
};
export const asNumber = (text) => {
  const [n, d] = solve(text);
  assert.equal(10000 % d, 0, `${text} ends`);
  return [n / d];
};
/** The decimal ends: only 2s and 5s below, in the simplest form. */
export const ends = (text) => {
  let [, d] = solve(text);
  for (const p of [2, 5]) while (d % p === 0) d /= p;
  return d === 1;
};
/** Two texts have the same value. */
export const equal = (a, b) => assert.deepEqual(solve(a), solve(b), `${a} = ${b}`);
/** Every equation in these texts that can be read is true: "[[4/9]] × [[3/4]] = [[1/3]]". */
export function trueLines(texts) {
  let read = 0;
  for (const line of texts) {
    if (typeof line !== 'string') continue;
    const chains = line.matchAll(/[\d[(][^=:;?…*²A-Za-z]*(?:=[^=:;?…*²A-Za-z,]*)+/g);
    for (const { 0: chain, index } of chains) {
      // A decimal that goes on, or a division with a remainder.
      if (/^(…|, remainder)/.test(line.slice(index + chain.length))) continue;
      const sides = chain
        .replace(/[.\s]+$/, '')
        .split('=')
        .map((s) => s.trim());
      if (sides.some((s) => !s || /\. |,/.test(s))) continue;
      sides.slice(1).forEach((s) => equal(sides[0], s));
      read += 1;
    }
  }
  return read;
}
