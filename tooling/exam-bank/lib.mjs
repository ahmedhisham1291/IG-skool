// Helpers of the exam bank: a template is one skill with several sets of numbers, so every exam
// that uses it shows other values. The answers are worked out here, never typed by hand.
export const R = (x) => Number(x.toFixed(10));
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const fr = (n, d) => `\\frac{${n}}{${d}}`;
export const DEG = ['°', 'degrees'];
export const MONEY = ['pounds', 'EGP', 'LE', '£', 'L.E.', 'L.E', 'egyptian pounds'];
export const sq = (u) => [`${u}^2`];
export const cu = (u) => [`${u}^3`];
/** The signed term of an expression: "+ 5x", "- 3". */
export const sg = (n, l = '') =>
  `${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 && l ? '' : Math.abs(n)}${l}`;
export const co = (n, l) => `${n === 1 ? '' : n === -1 ? '-' : n}${l}`;
/** An answer that is a fraction, written in lowest terms or as a mixed number. */
export function frac(n, d, as) {
  const g = gcd(n, d);
  const [p, q] = [n / g, d / g];
  const w = Math.floor(p / q);
  const text = as === 'mixed_number' && p > q ? `${w}${fr(p % q, q)}` : fr(p, q);
  const terminates = /^[25]*$/.test(factors(q).join(''));
  return {
    text,
    a: n / d,
    k: {
      allow_fraction: true,
      form: 'fraction',
      ...(as ? { written_as: [as] } : {}),
      ...(terminates && String(n / d).length < 7 ? {} : { tolerance: { abs: 0.00001 } }),
    },
  };
}
export function factors(n) {
  const out = [];
  for (let p = 2; n > 1; p += 1)
    while (n % p === 0) {
      out.push(p);
      n /= p;
    }
  return out;
}
/** "= 7.2", or "= 8.66\\ldots" when more digits follow. */
export const long = (x, d) => {
  const short = Number(x.toFixed(d));
  return Math.abs(short - x) < 1e-9
    ? `= ${short}`
    : `= ${Math.floor(x * 10 ** d) / 10 ** d}\\ldots`;
};
const bank = [];
let count = 0;
/** One template: the lesson it teaches (`unit:lesson folder prefix`), its marks, its values. */
export function q(lesson, marks, values, make) {
  count += 1;
  bank.push({ id: `t${String(count).padStart(3, '0')}`, lesson, marks, values, make });
}
export const templates = () => bank;
