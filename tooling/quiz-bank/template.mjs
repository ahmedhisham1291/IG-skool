// The templates written for the quizzes (docs/adr/0187) and for the chapter exams that the bank could
// not fill (`lesson(key, 'exam')`, docs/adr/0188): each belongs to one lesson and has
// several sets of values. `num` is a typed number, `ex` a typed expression, `mc` a choice whose
// first option is right. A `¶` in a text starts a new paragraph. Our own words, numbers and pictures.
import { withAnswer } from './answer-line.mjs';
import { withPicture } from './pictures.mjs';

const bank = [];
let current = '';
let group = 'own';
const seen = new Map();

/** The lesson of the templates that follow: `unit:lesson folder prefix`. */
export function lesson(key, kind = 'own') {
  current = key;
  group = kind;
}
const text = (s) => s.replaceAll('¶', '\n\n');
function add(marks, values, make) {
  const name = `${group}-${current.replace(':', '-')}`;
  const n = (seen.get(name) ?? 0) + 1;
  seen.set(name, n);
  bank.push({ id: `${name}-k${n}`, lesson: current, marks, values, make });
}
const args = (v) => (Array.isArray(v) ? v : [v]);
const picture = (p) => (p ? { f: p.f, c: p.c, reads: p.reads, calc: p.calc } : {});
/** make(...values) answers [stem, value, solution, key, picture]. */
export function num(marks, values, make) {
  add(marks, values, (v) => {
    const [s, a, sol, k, p] = make(...args(v));
    return { s: text(s), a, sol: withAnswer(text(sol), { value: a, key: k }), k, ...picture(p) };
  });
}
/** make(...values) answers [stem, accepted answers, solution, key, picture]. */
export function ex(marks, values, make) {
  add(marks, values, (v) => {
    const [s, e, sol, k, p] = make(...args(v));
    return {
      s: text(s),
      e: args(e),
      sol: withAnswer(text(sol), { accepted: args(e), key: k }),
      k,
      ...picture(p),
    };
  });
}
/** make(...values) answers [stem, [right, wrong, wrong, wrong], solution, picture]. */
export function mc(marks, values, make = (...v) => v) {
  add(marks, values, (v) => {
    const [s, m, sol, p] = make(...args(v));
    return { s: text(s), m: m.map(String), sol: text(sol), ...picture(p) };
  });
}
const BANKS = [
  'level-8-integers',
  'level-8-algebra',
  'level-8-decimals',
  'level-8-angles',
  'level-8-fractions-shapes',
  'level-8-sequences-graphs',
  'level-9-number-algebra',
  'level-9-shapes-data',
  'level-9-fractions-graphs',
  'book-topics',
  'lesson-gaps',
];
/** Every template written for the quizzes alone. */
export async function quizTemplates() {
  for (const name of BANKS) await import(`./bank/${name}.mjs`);
  return bank.filter((t) => t.id.startsWith('own-')).map(withPicture);
}
/** Every template written for the chapter exams alone. */
export async function examTemplates() {
  for (const name of ['small-chapters', 'level-8', 'level-9', 'four-attempts'])
    await import(`../chapter-exams/bank-${name}.mjs`);
  return bank.filter((t) => t.id.startsWith('exam-')).map(withPicture);
}
