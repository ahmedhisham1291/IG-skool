// The one rule for a letter x typed as a times sign (docs/adr/0046).
//
// Phone keyboards have no `×`, so pupils type `2^2x3x5` for 2² × 3 × 5. A letter `x` or `X`
// is read as multiplication only when it stands between two numeric factors:
// - on the left: a number (which covers a power such as `2^2`), or a bracket group that closes
//   with no letter inside it, such as `(2)` or `(2^2)`;
// - on the right: a number, or a bracket group with no letter inside it, such as `(5)`.
// Everywhere else `x` stays a variable: `2x`, `x^2`, `3x+1`, `2x(x+1)`, `(x+1)x(x-1)`.

export interface TimesToken {
  t: string;
  v: string;
}

const OPEN = '(';
const CLOSE = ')';

/** True for a letter symbol that makes a bracket group non-numeric (π is a number). */
function isLetter(tok: TimesToken): boolean {
  return (tok.t === 'sym' && tok.v !== 'π') || tok.t === 'fn';
}

/**
 * For each bracket token, whether its group (from `(` to the matching `)`) holds no letter.
 * One pass with a stack, so the rule stays linear in the length of the answer.
 */
function numericGroups(tokens: readonly TimesToken[]): boolean[] {
  const numeric = new Array<boolean>(tokens.length).fill(false);
  let letters = 0;
  const stack: { at: number; letters: number }[] = [];
  tokens.forEach((tok, i) => {
    if (isLetter(tok)) letters++;
    if (tok.t === 'op' && tok.v === OPEN) stack.push({ at: i, letters });
    else if (tok.t === 'op' && tok.v === CLOSE) {
      const open = stack.pop();
      if (open) {
        const pure = letters === open.letters;
        numeric[open.at] = pure;
        numeric[i] = pure;
      }
    }
  });
  return numeric;
}

/** True when the letter at `i` is an `x` that stands between two numeric factors. */
function isTimesSign(tokens: readonly TimesToken[], i: number, numeric: boolean[]): boolean {
  const tok = tokens[i];
  if (!tok || tok.t !== 'sym' || (tok.v !== 'x' && tok.v !== 'X')) return false;
  const left = tokens[i - 1];
  const right = tokens[i + 1];
  if (!left || !right) return false;
  const leftOk = left.t === 'num' || (left.v === CLOSE && numeric[i - 1] === true);
  const rightOk = right.t === 'num' || (right.v === OPEN && numeric[i + 1] === true);
  return leftOk && rightOk;
}

/** Replaces every `x` that stands between two numeric factors by a `*` operator. */
export function readTimesLetters<T extends TimesToken>(tokens: T[], times: T): T[] {
  const numeric = numericGroups(tokens);
  return tokens.map((tok, i) => (isTimesSign(tokens, i, numeric) ? times : tok));
}
