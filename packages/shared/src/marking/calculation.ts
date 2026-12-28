// A calculation typed as a numeric answer (docs/adr/0145): `10 x 10 x 3.14` for 314. It is worked
// out exactly where it can be, so a rounded value is never mistaken for an exact one.

import { constantOf, quotientOf } from './algebra.ts';
import type { Expr } from './expression.ts';
import { attempt, readValue, someNode } from './values.ts';

export interface Calculation {
  value: number;
  /** False when the value has π or a root in it and so no last decimal place. */
  exact: boolean;
  /** One whole number over another, such as `2/5`: a fraction, not a sum left to do. */
  isFraction: boolean;
  /** The value with π in place of a typed 3.14, 3.142 or 22/7; null when none was typed. */
  withPi: number | null;
}

/** True when there is something to work out: not a number, a letter or a negative of one. */
export function hasOperation(e: Expr): boolean {
  if (e.k === 'prod' && e.num.length === 1 && e.den.length === 0)
    return hasOperation(e.num[0] as Expr);
  return e.k !== 'num' && e.k !== 'sym';
}

const TYPED_PI = new Set(['3.14', '3.142']);
const isNumber = (e: Expr, v: string) => e.k === 'num' && e.v === v;

/** The value of a tree with no letter but π; `typedPi` also reads 3.14, 3.142 and 22/7 as π. */
function evaluate(e: Expr, pi: number, typedPi: boolean): number {
  const read = (x: Expr): number => {
    switch (x.k) {
      case 'num':
        return typedPi && TYPED_PI.has(x.v) ? Math.PI : Number(x.v);
      case 'sym':
        return x.v === 'π' ? pi : NaN;
      case 'mixed':
        return Number(x.whole) + Number(x.num) / Number(x.den);
      case 'sum':
        return x.terms.reduce((total, term) => total + read(term), 0);
      case 'prod': {
        const of = (list: readonly Expr[]) => list.reduce((total, f) => total * read(f), 1);
        const fix = typedPi && isTypedSevenths(x) ? (Math.PI * 7) / 22 : 1;
        return ((x.neg ? -1 : 1) * fix * of(x.num)) / of(x.den);
      }
      case 'pow':
        return read(x.base) ** read(x.exp);
      case 'root': {
        const index = x.index ? read(x.index) : 2;
        return index === 3 ? Math.cbrt(read(x.arg)) : read(x.arg) ** (1 / index);
      }
      case 'pm':
        return NaN;
    }
  };
  return read(e);
}

function isTypedSevenths(e: Expr): boolean {
  return (
    e.k === 'prod' && e.num.some((f) => isNumber(f, '22')) && e.den.some((f) => isNumber(f, '7'))
  );
}

const usesTypedPi = (e: Expr) =>
  someNode(e, (x) => (x.k === 'num' && TYPED_PI.has(x.v)) || isTypedSevenths(x));

/** `1,200` → `1200`: a comma that groups digits in threes. */
export function joinThousands(text: string): string {
  return text.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
}

/** Works a tree out, with `pi` as the value of π. Null when it holds a letter or has no value. */
export function calculate(expr: Expr, pi = Math.PI): Calculation | null {
  const whole = attempt(() => constantOf(quotientOf(expr)));
  const value = whole ? Number(whole.n) / Number(whole.d) : evaluate(expr, pi, false);
  if (!Number.isFinite(value)) return null;
  return {
    value,
    exact: whole !== null,
    isFraction: isSimpleFraction(expr),
    withPi: usesTypedPi(expr) ? evaluate(expr, pi, true) : null,
  };
}

function isSimpleFraction(e: Expr): boolean {
  if (e.k === 'mixed') return true;
  if (e.k !== 'prod' || e.num.length !== 1) return false;
  const [top, bottom] = [e.num[0] as Expr, e.den[0]];
  if (!bottom) return isSimpleFraction(top);
  return e.den.length === 1 && !hasOperation(top) && !hasOperation(bottom);
}

/** Reads a numeric answer as a calculation, or null. No key of a number has a letter x in it. */
export function readCalculation(text: string, pi?: number): Calculation | null {
  const read = readValue(joinThousands(text), { timesX: true });
  return read?.k === 'one' && hasOperation(read.expr) ? calculate(read.expr, pi) : null;
}
