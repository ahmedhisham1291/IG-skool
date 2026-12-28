// 15-D3: no typed character disappears from the drawing of an answer, and none is read as LaTeX.
import katex from 'katex';
import { KATEX_OPTIONS } from '@/ui/math/html';
import { previewContent } from '../components/AnswerBox';
import { answerToLatex } from '../model/answerLatex';

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', '#x27': "'" };

/** What a drawing shows, as text; throws where KaTeX cannot read the LaTeX. */
function shown(latex: string): string {
  const mathml = katex.renderToString(latex, {
    ...KATEX_OPTIONS,
    output: 'mathml',
    throwOnError: true,
  });
  let text = '';
  let hidden = 0;
  for (const [, close, tag, chars] of mathml.matchAll(/<(\/?)(\w+)[^>]*>|([^<]+)/g)) {
    // The LaTeX itself, kept beside the drawing, and what only takes up room.
    if (tag === 'annotation' || tag === 'mphantom') hidden += close ? -1 : 1;
    if (chars && hidden === 0) text += chars;
  }
  return text.replace(/&(#?\w+);/g, (entity, name: string) => ENTITIES[name] ?? entity);
}

const other = (text: string) => `\\vphantom{0}\\text{${text}}`;

it.each([
  ['Arabic digits', '٣٫٥', other('٣٫٥'), '٣٫٥'],
  ['Persian digits', '۳/۴', `\\frac{${other('۳')}}{${other('۴')}}`, '۳۴'],
  ['a one-character fraction', '½', '\\frac{1}{2}', '12'],
  ['a mixed number', '1¾', '1\\frac{3}{4}', '134'],
  ['a curly apostrophe', 'A’', "A'", 'A′'],
  ['a prime', 'A′(2,3)', "A'\\left(2,3\\right)", 'A′(2,3)'],
  ['a spaced fraction', '1 / 2', '\\frac{1}{2}', '12'],
  ['a spaced mixed number', '1 1 / 2', '1\\,\\frac{1}{2}', '1 12'],
  ['a fraction with nothing above', '/2', '\\frac{\\square }{2}', '□2'],
  ['a fraction after a sign', '3+/2', '3+\\frac{\\square }{2}', '3+□2'],
  ['not equal', 'x≠3', 'x\\ne 3', 'x≠3'],
  ['the micro sign', '700 µm', '700\\,\\mu m', '700 μm'],
  ['the Greek letter', '700 μm', '700\\,\\mu m', '700 μm'],
  ['superscripts', '10⁻⁴', '10^{-4}', '10−4'],
  ['a cube root', '∛(8)', '\\sqrt[3]{8}', '83'],
  ['a dot for times', '2·3', '2\\cdot 3', '2⋅3'],
  ['a long dash', '–5', '-5', '−5'],
  ['a word in Arabic', '5 سم', `5\\,${other('سم')}`, '5 سم'],
  ['brackets and marks', '[1;2]?', '\\text{[}1\\text{;}2\\text{]?}', '[1;2]?'],
  ['an emoji', '5😀', `5${other('😀')}`, '5😀'],
  ['a bar with no number below', '(3/)', '\\left(\\frac{3}{\\square }\\right)', '(3□)'],
])('draws %s', (_name, typed, latex, seen) => {
  expect(answerToLatex(typed)).toBe(latex);
  const drawn = shown(latex).replace(/[\u00a0\u2009\u200a]/g, ' ');
  expect(drawn.replace(/[\u2061\u200b]/g, '')).toBe(seen);
});

it('keeps what stands raised in the part of the fraction it belongs to', () => {
  expect(answerToLatex('x²/3')).toBe('\\frac{x^{2}}{3}');
  expect(answerToLatex('45°/2')).toBe('\\frac{45^{\\circ}}{2}');
  expect(answerToLatex('2^3²')).toBe('{2^{3}}^{2}');
});

it('lets no typed character out of the text it is drawn in', () => {
  for (const special of ['\\', '{', '}', '$', '%', '#', '&', '_', '~']) {
    const latex = answerToLatex(`é${special}é`);
    // Each run of plain text is closed before the sign, and the sign is a command, not itself.
    expect(latex.split(other('é'))).toEqual(['', expect.stringMatching(/^\\/), '']);
  }
  const attack = '"}\\href{javascript:x}{y}\\text{"%';
  expect(shown(answerToLatex(attack)).replace(/[^a-z:]/g, '')).toBe('hrefjavascript:xytext');
});

it('is LaTeX that KaTeX reads, whatever is typed and wherever the caret stands', () => {
  const chars = [
    ...'0٣٫.½²⁻’″°^/ ∕√∛()[]{}\\$%#&_~*·÷πµ±≤⩽≠-–=,;?"`@|xéس€😀\u0301\u0007\ud800\u200f\n',
  ];
  let seed = 7;
  const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 1500; round++) {
    const units = Array.from({ length: 1 + next(7) }, () => chars[next(chars.length)] ?? '');
    const text = units.join('');
    expect(() => shown(answerToLatex(text))).not.toThrow();
    const at = units.slice(0, next(units.length + 1)).join('').length;
    const withCaret = answerToLatex(text, '{\\vert}', at);
    expect(withCaret.split('{\\vert}')).toHaveLength(2);
    expect(() => shown(withCaret)).not.toThrow();
  }
});

it('stays one piece of maths in the box', () => {
  expect(previewContent('5$}')).toBe('$5\\$\\}$');
});
