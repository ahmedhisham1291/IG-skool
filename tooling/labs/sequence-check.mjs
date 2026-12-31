// Works out the sequences and function machines written in a plain lab, for its number test
// (docs/LAB_GUIDE.md, section 5): a rule in words is run, an nth term is read as maths.
import assert from 'node:assert/strict';

import { calc } from './algebra-check.mjs';
import { slotsOf } from './plain-check.mjs';

const tidy = (n) => Number(n.toPrecision(12)) + 0;
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** One step in words or signs: "subtract 5", "× 2", "square", "power 4". */
export function step(words) {
  const [, name, number] = /^(\S+?)(?:\s(?:by )?(.+))?$/.exec(words.trim().toLowerCase());
  const n = number === undefined ? undefined : calc(number);
  const DO = {
    add: (v) => v + n,
    '+': (v) => v + n,
    subtract: (v) => v - n,
    '−': (v) => v - n,
    multiply: (v) => v * n,
    '×': (v) => v * n,
    divide: (v) => v / n,
    '÷': (v) => v / n,
    square: (v) => v ** 2,
    cube: (v) => v ** 3,
    power: (v) => v ** n,
  };
  assert.ok(DO[name], `cannot read the step "${words}"`);
  return (v) => tidy(DO[name](v));
}
/** A machine given by its boxes, run on a number. */
export const machine = (ops, v) => ops.reduce((a, o) => step(o)(a), v);
/**
 * The first `n` terms of a rule in words. "square, then subtract 5" does both steps for each term;
 * "add 1, add 2, add 3" does one step for each term.
 */
export function run(rule, first, n) {
  const both = / then /.test(rule);
  const steps = rule.split(/, (?:then )?/);
  const list = [first];
  while (list.length < n)
    list.push(
      both || steps.length === 1
        ? machine(steps, list.at(-1))
        : step(steps[list.length - 1])(list.at(-1)),
    );
  return list;
}
/** "The first term is 4. The rule is: square, then subtract 10." with the next terms as the answer. */
export function ruled(q) {
  const [, first, rule] = /first term is (−?[\d.]+)\. The rule is: (.+?)\. /.exec(q.q) ?? [];
  assert.ok(rule, `cannot read ${q.q}`);
  return run(rule, calc(first), slotsOf(q).length + 1).slice(1);
}
/** The numbers of "4, 4[[1/3]], 5" with mixed numbers and minus signs. */
export const numbers = (text) => text.split(', ').map((t) => calc(t));
export const differences = (list) => list.slice(1).map((v, i) => tidy(v - list[i]));
/** linear, quadratic or neither. */
export function kind(list) {
  const same = (l) => l.every((v) => near(v, l[0]));
  const first = differences(list);
  return same(first) ? 'linear' : same(differences(first)) ? 'quadratic' : 'neither';
}
/** Does an nth term give this list? */
export const fits = (term, list) => list.every((v, i) => near(calc(term, { n: i + 1 }), v));
/** "The nth term is ... Find these terms." with the lines "1st: ", "10th term: ", or "Find the 4th term." */
export function termsOf(q) {
  const [, term] = /\*n\*th term is (.+?)\. /.exec(q.q) ?? [];
  assert.ok(term, `cannot read ${q.q}`);
  const places = [...(q.parts.join(' ') + q.q).matchAll(/(\d+)(?:st|nd|rd|th)/g)];
  return places.map(([, n]) => tidy(calc(term, { n: Number(n) })));
}
/** The outputs of the machine in the picture for the inputs "x = 5: y = ". */
export const outputs = (q) =>
  [...q.parts.join(' ').matchAll(/\*x\* = (−?[\d.]+):/g)].map(([, x]) =>
    machine(q.pic[1].ops, calc(x)),
  );
