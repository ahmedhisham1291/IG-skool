// The last line of a worked solution: the answer as a kid would write it. The phone also needs it:
// its help shows the solution up to the place where the answer begins (docs/adr/0173).
import { fr, gcd } from '../exam-bank/lib.mjs';

/** A typed expression as maths: `(y-7)/3`, `4.5*10^7`, `-2<x<5`, `x=5, y=2`. */
export function asMaths(text) {
  return text
    .replace(/\(([^()]+)\)\/\(([^()]+)\)/g, String.raw`\dfrac{$1}{$2}`)
    .replace(/\(([^()]+)\)\/(\w+)/g, String.raw`\dfrac{$1}{$2}`)
    .replace(/(\w+)\/\(([^()]+)\)/g, String.raw`\dfrac{$1}{$2}`)
    .replace(/(\w+)\/(\w+)/g, String.raw`\dfrac{$1}{$2}`)
    .replace(/\^(-?\w+)/g, '^{$1}')
    .replace(/([\d}])\*(?=\d)/g, String.raw`$1 \times `)
    .replaceAll('*', '')
    .replace(/,\s*/g, String.raw`,\; `)
    .replace(/([\w})])([-+<>=])/g, '$1 $2 ')
    .replace(/([-+<>=]) +/g, '$1 ')
    .replace(/^\+ /, '');
}

/** A number in the form its key asks for: whole, decimal, fraction or mixed number. */
function number(value, key) {
  const form = key.written_as?.[0] ?? (key.form === 'fraction' ? 'fraction' : undefined);
  if (!form && Math.abs(value * 1e4 - Math.round(value * 1e4)) < 1e-7)
    return `${Number(value.toFixed(4))}`;
  let d = 1;
  while (d < 2000 && Math.abs(value * d - Math.round(value * d)) > 1e-7) d += 1;
  const n = Math.round(value * d);
  if (d === 1) return `${n}`;
  const g = gcd(n, d);
  const [p, q] = [n / g, d / g];
  return form === 'mixed_number' && p > q ? `${Math.floor(p / q)}${fr(p % q, q)}` : fr(p, q);
}

const UNIT = { '°': String.raw`^\circ` };

/** The solution with the answer as its last line, unless it ends with the answer already. */
export function withAnswer(solution, { value, accepted, key = {} }) {
  const maths = accepted ? asMaths(accepted[0]) : number(value, key);
  const bare = solution.trim().replace(/\.$/, '');
  if (bare.endsWith(`= ${maths}$`)) return solution;
  const unit = key.units?.[0];
  // A square or cubic unit is maths, or a kid would read "cm^2".
  const named = unit === 's' ? 'seconds' : unit?.replace(/\^(\d)/, '$^$1$$');
  const after = unit && !UNIT[unit] ? ` ${named}` : '';
  return `${solution}\n\nThe answer is **$${maths}${UNIT[unit] ?? ''}$**${after}.`;
}
