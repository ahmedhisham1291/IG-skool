// Whether two expressions are the same maths (docs/adr/0145). An expression becomes a quotient of
// two polynomials with exact rational coefficients over its letters, π and square roots, so two
// ways of writing it are equal exactly when the cross products are the same polynomial. Nothing is
// sampled or rounded, so there is no false match; what this form cannot hold (a power with a
// letter in it, the root of a sum, ±) throws and is compared as written instead.

import { type Expr, ExpressionError } from './expression.ts';

interface Rational {
  n: bigint;
  d: bigint;
}

/** Powers by atom: a letter, `π`, or a square root written `√2` or `√k`. */
type Powers = ReadonlyMap<string, number>;
interface Term {
  powers: Powers;
  c: Rational;
}
type Poly = ReadonlyMap<string, Term>;
export interface Quotient {
  p: Poly;
  q: Poly;
}

// Limits that keep any answer of 200 characters cheap: real answers stay far below them.
const MAX_TERMS = 200;
const MAX_POWER = 60;
const MAX_NUMBER = 10n ** 300n;
const MAX_ROOT_FACTOR = 1000n;
const MAX_PRODUCTS = 20_000;

const ZERO: Poly = new Map();
const ONE = constant({ n: 1n, d: 1n });

/** The values a pupil may use for π, as exact fractions: 3.14, 3.142 and 22/7. */
export const PI_VALUES: readonly Rational[] = [
  { n: 157n, d: 50n },
  { n: 1571n, d: 500n },
  { n: 22n, d: 7n },
];

function gcd(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b];
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function rational(n: bigint, d: bigint): Rational {
  if (d === 0n) throw new ExpressionError('Division by zero');
  if (n > MAX_NUMBER || n < -MAX_NUMBER || d > MAX_NUMBER || d < -MAX_NUMBER)
    throw new ExpressionError('Number too large');
  const g = gcd(n, d < 0n ? -d : d);
  return d < 0n ? { n: -n / g, d: -d / g } : { n: n / g, d: d / g };
}

const timesRational = (a: Rational, b: Rational) => rational(a.n * b.n, a.d * b.d);

/** `12.50` as an exact fraction. */
function readRational(text: string): Rational {
  const [whole = '', decimals = ''] = text.split('.');
  return rational(BigInt(`${whole}${decimals}` || '0'), 10n ** BigInt(decimals.length));
}

function polynomial(terms: readonly Term[]): Poly {
  const out = new Map<string, Term>();
  for (const term of terms) {
    const key = [...term.powers]
      .map(([atom, e]) => `${atom}^${e}`)
      .sort()
      .join('*');
    const before = out.get(key);
    const c = before
      ? rational(before.c.n * term.c.d + term.c.n * before.c.d, before.c.d * term.c.d)
      : term.c;
    if (c.n === 0n) out.delete(key);
    else out.set(key, { powers: term.powers, c });
  }
  if (out.size > MAX_TERMS) throw new ExpressionError('Too many terms');
  return out;
}

function constant(c: Rational): Poly {
  return polynomial([{ powers: new Map(), c }]);
}

function atom(name: string): Poly {
  return polynomial([{ powers: new Map([[name, 1]]), c: { n: 1n, d: 1n } }]);
}

/** The product of two terms; a square root times itself is what stands under it. */
function timesTerm(a: Term, b: Term): Term {
  const powers = new Map(a.powers);
  let c = timesRational(a.c, b.c);
  const raise = (name: string, by: number) => {
    const e = (powers.get(name) ?? 0) + by;
    if (e > MAX_POWER) throw new ExpressionError('Power too large');
    powers.set(name, e);
  };
  for (const [name, e] of b.powers) raise(name, e);
  for (const [name, e] of [...powers]) {
    if (!name.startsWith('√') || e < 2) continue;
    const under = name.slice(1);
    if (e % 2 === 0) powers.delete(name);
    else powers.set(name, 1);
    const half = Math.floor(e / 2);
    if (/^\d/.test(under)) c = timesRational(c, { n: BigInt(under) ** BigInt(half), d: 1n });
    else raise(under, half);
  }
  return { powers, c };
}

/** Products of terms still allowed for the expression being read; a tower of powers spends them. */
let productsLeft = 0;

function times(a: Poly, b: Poly): Poly {
  productsLeft -= a.size * b.size;
  if (productsLeft < 0) throw new ExpressionError('Too much to work out');
  return polynomial([...a.values()].flatMap((x) => [...b.values()].map((y) => timesTerm(x, y))));
}

const plus = (a: Poly, b: Poly) => polynomial([...a.values(), ...b.values()]);
const minus = (a: Poly, b: Poly) => plus(a, times(b, constant({ n: -1n, d: 1n })));

function over(p: Poly, q: Poly): Quotient {
  if (q.size === 0) throw new ExpressionError('Division by zero');
  return { p, q };
}

function power(base: Quotient, exponent: Quotient): Quotient {
  const e = constantOf(exponent);
  if (!e || e.d !== 1n || e.n > BigInt(MAX_POWER) || e.n < -BigInt(MAX_POWER))
    throw new ExpressionError('Not a whole power');
  if (e.n === 0n && base.p.size === 0) throw new ExpressionError('No value for 0 to the power 0');
  const steps = Math.abs(Number(e.n));
  let [p, q] = [ONE, ONE];
  for (let i = 0; i < steps; i++) [p, q] = [times(p, base.p), times(q, base.q)];
  return e.n < 0n ? over(q, p) : over(p, q);
}

/** The square root of a whole number: `√72` is `6√2`, one root for each prime. */
function rootOfWhole(whole: bigint): Poly {
  let [left, outside] = [whole, 1n];
  let roots = ONE;
  for (let f = 2n; f <= MAX_ROOT_FACTOR && f * f <= left; f++) {
    while (left % (f * f) === 0n) [left, outside] = [left / (f * f), outside * f];
    if (left % f === 0n) [left, roots] = [left / f, times(roots, atom(`√${f}`))];
  }
  if (left > MAX_ROOT_FACTOR * MAX_ROOT_FACTOR) throw new ExpressionError('Root too large');
  if (left > 1n) roots = times(roots, atom(`√${left}`));
  return times(roots, constant({ n: outside, d: 1n }));
}

/** The square root of a number, or of a number times letters that each stand once (`√(4k)`). */
function squareRoot(arg: Quotient): Quotient {
  const under = constantOf({ p: arg.q, q: ONE });
  const [term, more] = [...arg.p.values()];
  if (!under || more) throw new ExpressionError('Root of a sum');
  if (!term) return over(ZERO, ONE);
  const c = timesRational(term.c, rational(under.d, under.n));
  if (c.n < 0n) throw new ExpressionError('Root of a negative number');
  let p = times(rootOfWhole(c.n * c.d), constant({ n: 1n, d: c.d }));
  for (const [name, e] of term.powers) {
    // √(x²) is x only when x is not negative, so it is not simplified.
    if (e !== 1 || name.startsWith('√')) throw new ExpressionError('Root of a power');
    p = times(p, atom(`√${name}`));
  }
  return over(p, ONE);
}

function cubeRoot(arg: Quotient): Quotient {
  const c = constantOf(arg);
  if (!c) throw new ExpressionError('Cube root of a letter');
  const whole = (n: bigint) => {
    const root = BigInt(Math.round(Math.cbrt(Number(n))));
    if (root ** 3n !== n) throw new ExpressionError('Not a cube');
    return root;
  };
  return over(constant(rational(whole(c.n), whole(c.d))), ONE);
}

/** The number a quotient is when no letter, π or root is left in it, else null. */
export function constantOf({ p, q }: Quotient): Rational | null {
  const read = (poly: Poly): Rational | null => {
    if (poly.size === 0) return { n: 0n, d: 1n };
    const only = poly.get('');
    return poly.size === 1 && only ? only.c : null;
  };
  const [top, bottom] = [read(p), read(q)];
  return top && bottom ? rational(top.n * bottom.d, top.d * bottom.n) : null;
}

/** Reads a tree as a quotient of polynomials, with `pi` for π when given. Throws ExpressionError. */
export function quotientOf(e: Expr, pi?: Rational): Quotient {
  const read = (x: Expr): Quotient => {
    switch (x.k) {
      case 'num':
        return over(constant(readRational(x.v)), ONE);
      case 'sym':
        return over(x.v === 'π' && pi ? constant(pi) : atom(x.v), ONE);
      case 'mixed': {
        const [whole, n, d] = [BigInt(x.whole), BigInt(x.num), BigInt(x.den)];
        return over(constant(rational(whole * d + n, d)), ONE);
      }
      case 'sum':
        return x.terms
          .map(read)
          .reduce((a, b) => over(plus(times(a.p, b.q), times(b.p, a.q)), times(a.q, b.q)));
      case 'prod': {
        let result = over(constant({ n: x.neg ? -1n : 1n, d: 1n }), ONE);
        for (const f of x.num.map(read)) result = over(times(result.p, f.p), times(result.q, f.q));
        for (const f of x.den.map(read)) result = over(times(result.p, f.q), times(result.q, f.p));
        return result;
      }
      case 'pow':
        return power(read(x.base), read(x.exp));
      case 'root': {
        const index = x.index ? constantOf(read(x.index)) : null;
        if (!x.index) return squareRoot(read(x.arg));
        if (index?.n !== 3n || index.d !== 1n) throw new ExpressionError('Unknown root');
        return cubeRoot(read(x.arg));
      }
      case 'pm':
        throw new ExpressionError('Two values');
    }
  };
  productsLeft = MAX_PRODUCTS;
  return read(e);
}

/** True when the two are equal for every value of their letters. */
export function sameQuotient(a: Quotient, b: Quotient): boolean {
  productsLeft = MAX_PRODUCTS;
  return minus(times(a.p, b.q), times(b.p, a.q)).size === 0;
}
