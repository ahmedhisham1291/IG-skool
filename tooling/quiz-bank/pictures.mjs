// Pictures for the templates of the quizzes and chapter exams that name a shape in words only (the
// owner's rule of 28 December 2026, docs/question-figures/GUIDE.md). A rule reads the numbers from
// the question itself, so the two cannot differ. A rule that answers nothing leaves the question
// without a picture: when the picture would be the answer, or would only decorate.
const R = (x) => Number(x.toFixed(4));
const says = (text) => ({ by_eye: text });
const sketch = (rest) => ({ kind: 'shape', scale: 'sketch', ...rest });
/** The numbers of a text, in order: 70, 48.5, -3. */
export const numbers = (s) => [...s.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const degrees = (s) =>
  [...s.matchAll(/\$(\d+(?:\.\d+)?)\^\\circ\$/g)].map((m) => Number(m[1]));
const angle = (at, text) => (text ? { at, text } : { at });

/** Triangle ABC from the angles at A and B; `marks` are angles, [corner, letter or nothing]. */
export const triangle = (a, b, marks, more = {}) =>
  sketch({
    parts: [{ shape: 'triangle', given: { base: 8, left_angle: a, right_angle: b } }],
    angles: marks.map(([at, text]) => angle(at, text)),
    ...more,
  });
/** A right-angled triangle with its right angle at A. */
export const rightTriangle = (base, height, more = {}) =>
  sketch({
    parts: [{ shape: 'triangle', given: { base, height, apex: 0 } }],
    ...more,
    angles: [{ at: 'CAB', right: true }, ...(more.angles ?? [])],
  });
const exteriors = ([p, q]) => {
  const r = 360 - p - q;
  return {
    f: sketch({
      parts: [{ shape: 'triangle', given: { base: 8, left_angle: 180 - p, right_angle: 180 - q } }],
      points: [
        { name: 'X', on: 'AB', ratio: 1.3 },
        { name: 'Y', on: 'BC', ratio: 1.3 },
        { name: 'Z', on: 'CA', ratio: 1.3 },
      ],
      lines: [
        { from: 'B', to: 'X' },
        { from: 'C', to: 'Y' },
        { from: 'A', to: 'Z' },
      ],
      angles: [angle('ZAB'), angle('XBC'), angle('YCA', 'x')],
    }),
    c: says(`360 - ${p} - ${q} = ${r}`),
    // The third angle may be as big as one that is given.
    ...([p, q].includes(r) ? { reads: true } : {}),
  };
};
const thirdAngle = ([a, b]) => ({
  f: triangle(a, b, [['CAB'], ['ABC'], ['BCA', 'x']]),
  c: says(`180 - ${a} - ${b} = ${R(180 - a - b)}`),
});
const bisected = ([a, b]) => {
  const c = 180 - a - b;
  const sin = (x) => Math.sin((x * Math.PI) / 180);
  // The bisector from C meets AB where AD : DB is AC : CB, as the sines of B and A.
  const ratio = R(sin(b) / (sin(a) + sin(b)));
  return {
    f: triangle(a, b, [['CAB'], ['ABC'], ['ACD', 'x'], ['DCB', 'x']], {
      points: [{ name: 'D', on: 'AB', ratio }],
      lines: [{ from: 'C', to: 'D' }],
    }),
    c: says(`(180 - ${a} - ${b}) / 2 = ${c / 2}`),
  };
};

/** A circle with one measure written on it, or a letter for the unknown one. */
export const circle = (show, value, unit, text) => ({
  kind: 'shape',
  ...(unit ? { unit } : {}),
  ...(text ? { scale: 'sketch' } : {}),
  parts: [{ shape: 'circle', radius: show === 'radius' ? value : value / 2 }],
  round: [{ part: 0, show, ...(text ? { text } : {}) }],
});

/** Angles next to each other on a straight line or round a point, and the one that is left. */
const leftOver = ({ s }) => {
  const sizes = degrees(s);
  const [n] = numbers(s);
  const given = /^Mona/.test(s) ? Array(n).fill(sizes.at(-1)) : sizes;
  const turn = /round a point/.test(s) ? 360 : 180;
  const left = turn - given.reduce((a, b) => a + b, 0);
  // Three angles that fill half a turn leave no room for the letter.
  return (
    left > 0 &&
    left !== 180 && {
      f: {
        kind: 'lines',
        scale: 'sketch',
        figure: {
          form: 'point',
          angles: [...given.map((size) => ({ size })), { size: left, text: 'x' }],
        },
      },
      c: says(`${turn} - ${given.join(' - ')} = ${left}`),
      // What is left may be as big as an angle that is given.
      ...(given.includes(left) ? { reads: true } : {}),
    }
  );
};

const RULES = {
  'own-105-5-4-0a-k4': leftOver,
  'own-105-5-4-0b-k4': leftOver,
  'own-5-5-2-0a-k3': ({ s }) => exteriors(degrees(s)),
  'own-5-5-3-0b-k4': ({ s }) => bisected(degrees(s)),
  'own-5-5-3-0c-k2': ({ s }) =>
    /all \$8\$ cm long/.test(s) && {
      f: {
        kind: 'shape',
        unit: 'cm',
        parts: [{ shape: 'regular', sides: 3, side: 8 }],
        lengths: [{ of: 'AB' }, { of: 'BC' }, { of: 'CA' }],
      },
      c: says('three equal sides'),
    },
  'own-5-5-3-0d-k2': ({ s }) => thirdAngle(degrees(s)),
  'own-5-5-3-0d-k3': ({ s }) => {
    const [ab, ac, a] = numbers(s);
    return {
      f: {
        kind: 'shape',
        unit: 'cm',
        names_shown: true,
        parts: [{ shape: 'triangle', given: { base: ab, left_angle: a, left_side: ac } }],
        lengths: [{ of: 'AB' }, { of: 'CA' }],
        angles: [{ at: 'CAB' }],
      },
      c: says('two sides and the angle between them'),
    };
  },
  'own-5-5-3-0e-k3': ({ s }) => {
    const [a] = degrees(s);
    return {
      f: rightTriangle(6, R(6 * Math.tan((a * Math.PI) / 180)), {
        angles: [angle('ABC'), angle('BCA', 'x')],
      }),
      c: says(`180 - 90 - ${a} = ${90 - a}`),
    };
  },
  'own-5-5-3-0e-k4': ({ s }) =>
    /two equal sides/.test(s) && {
      f: {
        kind: 'shape',
        parts: [{ shape: 'triangle', given: { base: 6, height: 6, apex: 0 } }],
        angles: [{ at: 'CAB', right: true }],
        equal: [['AB', 'CA']],
      },
      c: says('two equal sides at the right angle'),
    },
  'own-5-5-1-0b-k4': ({ s }) => {
    const [a] = degrees(s);
    return (
      /^Two parallel lines/.test(s) &&
      a !== 90 && {
        f: {
          kind: 'lines',
          figure: { form: 'parallel', angle: a, labels: [{ line: 1, spot: 'above_right' }] },
        },
        c: says(`one of the eight angles is ${a}`),
      }
    );
  },
  'own-8-8-2-0a-k2': ({ s }) => {
    const [n] = numbers(s);
    if (/diameter of a circle/.test(s))
      return { f: circle('diameter', n, 'cm'), c: says(`3*${n}`) };
    if (/radius of a circle/.test(s)) return { f: circle('radius', n, 'cm'), c: says(`2*${n}`) };
    return undefined;
  },
  'own-8-8-2-0c-k1': ({ s }) => {
    const [n] = numbers(s);
    return { f: circle('diameter', R(n / 3.14), undefined, 'd'), c: says(`${n}/3.14`) };
  },
  'exam-11-11-2-0b-k1': ({ s }) => {
    const [a, b, c, d] = numbers(s);
    return {
      f: {
        kind: 'grid',
        x: { min: Math.min(a, 0) - 1, max: b + 1, step: 1 },
        y: { min: Math.min(c, 0) - 1, max: d + 1, step: 1 },
        lines: [{ x: a }, { x: b }, { m: 0, c }, { m: 0, c: d }],
      },
      c: says(`(${b} - ${a}) * (${d} - ${c}) = ${(b - a) * (d - c)}`),
    };
  },
};

/** The template, with the picture of its rule where its questions have none of their own. */
export function withPicture(t) {
  const rule = RULES[t.id];
  if (!rule) return t;
  return {
    ...t,
    make: (v) => {
      const x = t.make(v);
      return x.f ? x : { ...x, ...(rule(x) || {}) };
    },
  };
}
