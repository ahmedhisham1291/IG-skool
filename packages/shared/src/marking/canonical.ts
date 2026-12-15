// Writes an expression tree in one canonical form, so equivalent ways of writing it compare equal.
// Terms of a sum and factors of a product are sorted; nested sums and products are flattened;
// signs move to the front of a product; factors of 1 are dropped.

import type { Expr, Statement } from './expression.ts';

type Prod = Extract<Expr, { k: 'prod' }>;

export function canonicalStatement(st: Statement): string {
  return st.parts.map((p, i) => (i === 0 ? '' : (st.seps[i - 1] ?? '')) + canonical(p)).join('');
}

export function canonical(e: Expr): string {
  switch (e.k) {
    case 'num':
    case 'sym':
      return e.v;
    case 'pow':
      return `${wrap(e.base, true)}^${wrap(e.exp, true)}`;
    case 'root':
      return e.index
        ? `\\sqrt[${canonical(e.index)}](${canonical(e.arg)})`
        : `sqrt(${canonical(e.arg)})`;
    case 'pm':
      return `±${wrap(e.arg, true)}`;
    case 'mixed':
      return `${e.whole} ${e.num}/${e.den}`;
    case 'sum':
      return canonicalSum(e.terms);
    case 'prod':
      return canonicalProd(e);
  }
}

function canonicalSum(terms: Expr[]): string {
  const flat: string[] = [];
  const collect = (t: Expr, neg: boolean): void => {
    if (t.k === 'sum') t.terms.forEach((inner) => collect(inner, neg));
    else if (t.k === 'prod' && t.den.length === 0 && t.num.length === 1)
      collect(t.num[0] as Expr, t.neg !== neg);
    else flat.push(canonical(neg ? flip(t) : t));
  };
  terms.forEach((t) => collect(t, false));
  flat.sort((a, b) => compareKeys(stripSign(a), stripSign(b)) || compareKeys(a, b));
  return flat
    .map((s, i) => (i === 0 || s.startsWith('-') || s.startsWith('±') ? s : `+${s}`))
    .join('');
}

function canonicalProd(p: Prod): string {
  const num: Expr[] = [];
  const den: Expr[] = [];
  let neg = false;
  const collect = (e: Expr, inDen: boolean): void => {
    if (e.k === 'prod') {
      if (e.neg) neg = !neg;
      e.num.forEach((f) => collect(f, inDen));
      e.den.forEach((f) => collect(f, !inDen));
    } else if (e.k === 'sum' && e.terms.length === 1) {
      collect(e.terms[0] as Expr, inDen);
    } else {
      (inDen ? den : num).push(e);
    }
  };
  collect(p, false);
  const only = den.length === 0 && num.length === 1 ? (num[0] as Expr) : null;
  if (only && !neg) return canonical(only);
  // A negative mixed number is written as typed: `-1 3/5`, which reads back as the same.
  if (only?.k === 'mixed') return `-${canonical(only)}`;
  const numText = factors(num);
  const denText = factors(den);
  const body = denText
    ? `${numText || '1'}/${den.length > 1 || needsParens(den[0]) ? `(${denText})` : denText}`
    : numText || '1';
  return neg ? `-${body}` : body;
}

/** Sorted factors joined by `*`, with numbers first and factors of 1 dropped. */
function factors(list: Expr[]): string {
  const kept = list.filter((f) => !(f.k === 'num' && f.v === '1'));
  const texts = kept.map((f) => ({ isNum: f.k === 'num', text: wrap(f, false) }));
  texts.sort((a, b) => Number(b.isNum) - Number(a.isNum) || compareKeys(a.text, b.text));
  return texts.map((t) => t.text).join('*');
}

function wrap(e: Expr, strict: boolean): string {
  const text = canonical(e);
  const simple = e.k === 'num' || e.k === 'sym' || e.k === 'root';
  if (simple) return text;
  if (!strict && e.k === 'pow') return text;
  return `(${text})`;
}

function needsParens(e: Expr | undefined): boolean {
  return e !== undefined && (e.k === 'sum' || e.k === 'pow' || e.k === 'prod');
}

function flip(e: Expr): Expr {
  return e.k === 'prod' ? { ...e, neg: !e.neg } : { k: 'prod', neg: true, num: [e], den: [] };
}

function stripSign(s: string): string {
  return s.startsWith('-') ? s.slice(1) : s;
}

function compareKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
