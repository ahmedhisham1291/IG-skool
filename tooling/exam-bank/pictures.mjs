// Pictures for templates that name a shape in words only (the owner's rule of 28 December 2026,
// docs/question-figures/GUIDE.md): one function for each, from the values of the template. A picture
// holds what the question says and never the answer. These templates have none on purpose:
// - the picture would show the answer: t052, t180 and t312 (count the sides), t179 (is the largest
//   angle reflex?), t317 (see the right angle), t319, t338;
// - a sketch has no room for the ratio at each angle, and a bare shape would say nothing: t084,
//   t177, t224;
// - they are about points, areas or percentages in numbers, not about a drawn shape: t090,
//   t195 to t197, t199 to t202, t339, t343, t344; t314 would show where the arcs cross.
const LETTERS = 'ABCDEFGHIJKL';
const says = (text) => ({ by_eye: text });
const sketch = (rest) => ({ kind: 'shape', scale: 'sketch', ...rest });
const cm = (rest) => ({ kind: 'shape', unit: 'cm', ...rest });
const r2 = (x) => Number(x.toFixed(3));
const onCircle = (radius, degrees) => [
  r2(radius * Math.cos((degrees * Math.PI) / 180)),
  r2(radius * Math.sin((degrees * Math.PI) / 180)),
];
/** A polygon with n sides of different lengths, its first side at the bottom. */
const uneven = (n) =>
  Array.from({ length: n }, (_, i) =>
    onCircle(5, -90 - 180 / n + (360 / n) * (i + (i > 1 ? 0.28 * (i % 2 ? 1 : -1) : 0))),
  );
/** A grid that holds the points, the origin and the image, which is not drawn. */
function onGrid(shown, rest, hidden) {
  const all = [[0, 0], ...shown, ...hidden];
  const axis = (i) => ({
    min: Math.min(...all.map((p) => p[i])) - 1,
    max: Math.max(...all.map((p) => p[i])) + 1,
    step: 1,
  });
  return { kind: 'grid', x: axis(0), y: axis(1), ...rest };
}
const rectangle = (width, height, lengths) =>
  sketch({ parts: [{ shape: 'rectangle', width, height }], lengths });
/** The corners of a polygon and a line from the centre to each of them. The corners fix the angle, so none is marked. */
function inCircle(n) {
  const points = Array.from({ length: n }, (_, i) => onCircle(5, -90 - 180 / n + (360 / n) * i));
  const spoke = (i) => ({ from: 'O', to: LETTERS[i] });
  const across = (i) => ({ from: LETTERS[i], to: LETTERS[i + n / 2] });
  // A figure holds 8 lines: with an even number of corners, a line goes through the centre.
  const halves = n % 2 === 0;
  const lines = Array.from({ length: halves ? n / 2 : Math.min(n, 8) }, (_, i) =>
    halves ? across(i) : spoke(i),
  );
  const last =
    n > 8 && !halves ? [{ shape: 'polygon', points: [points[8], points[0], [0, 0]] }] : [];
  return {
    kind: 'shape',
    parts: [
      { shape: 'circle', radius: 5 },
      { shape: 'polygon', points, names: [...LETTERS.slice(0, n)] },
      ...last,
    ],
    points: [{ name: 'O', circle: 0, angle: null }],
    lines,
  };
}

const PICTURES = {
  t010: ([w]) => ({
    // With 6 the label would hold a number of the answer 6x + 36, so it stays out.
    f: rectangle(18, 5, w === 6 ? [] : [{ of: 'BC', text: `x + ${w}` }]),
    c: says(`width x + ${w}, length twice as long: 6x + ${6 * w}`),
  }),
  t054: () => ({
    f: sketch({
      parts: [{ shape: 'circle', radius: 5 }],
      round: [{ part: 0, show: 'radius', text: 'r' }],
    }),
    c: says('the circumference is in the question, the radius r is asked'),
  }),
  t055: ([r]) => ({
    f: cm({
      parts: [{ shape: 'circle', radius: r }],
      round: [{ part: 0, show: 'radius' }],
    }),
    c: says(`one turn is 2*pi*${r} cm`),
  }),
  t092: ([p, x]) => ({
    f: onGrid(
      [p],
      {
        points: [{ at: p, name: 'P' }],
        lines: [{ x, style: 'mirror', ...(x > 0 ? { name: `x = ${x}` } : {}) }],
      },
      [[2 * x - p[0], p[1]]],
    ),
    c: says(`the image is (${2 * x - p[0]}, ${p[1]})`),
  }),
  t123: ([k]) => ({
    f: sketch({
      parts: [{ shape: 'triangle', given: { base: 18, height: 5, apex: 0 } }],
      lengths: [
        { of: 'AB', text: `${k}y` },
        { of: 'CA', text: 'y' },
      ],
      angles: [{ at: 'CAB', right: true }],
    }),
    c: says(`half of ${k}y times y = ${k / 2}y^2`),
  }),
  t150: ([l, w]) => ({
    f: cm({
      parts: [{ shape: 'rectangle', width: l, height: w }],
      lengths: [{ of: 'AB' }, { of: 'BC' }],
    }),
    c: says(`upper bounds ${l + 0.5} and ${w + 0.5}`),
  }),
  t178: ([n]) => ({
    f: sketch({
      parts: [{ shape: 'polygon', points: uneven(n), names: [...LETTERS.slice(0, n)] }],
      angles: [{ at: `${LETTERS[n - 1]}AB`, text: 'x' }],
    }),
    c: says(`${n} sides, one interior angle x`),
  }),
  t181: ([n]) =>
    n > 12
      ? {}
      : {
          // Regular, so drawn to scale; then no angle is marked.
          f: {
            kind: 'shape',
            parts: [{ shape: 'regular', sides: n, side: 3 }],
            points: [{ name: 'X', on: 'AB', ratio: 1.8 }],
            lines: [{ from: 'B', to: 'X' }],
          },
          c: says(`${n} equal exterior angles make 360 degrees`),
        },
  t182: ([k]) => ({
    f: sketch({
      parts: [{ shape: 'polygon', points: uneven(k + 1), names: [...LETTERS.slice(0, k + 1)] }],
      points: [{ name: 'X', on: 'AB', ratio: 1.6 }],
      lines: [{ from: 'B', to: 'X' }],
      angles: [{ at: 'XBC', text: 'x' }],
    }),
    c: says(`${k + 1} sides, one exterior angle x`),
  }),
  t191: ([a, b]) => ({
    f: cm({
      parts: [
        { shape: 'circle', radius: b },
        { shape: 'circle', radius: a },
      ],
    }),
    c: says(`2*pi*${b} - 2*pi*${a} = ${2 * (b - a)}*pi`),
  }),
  t210: ([, n]) =>
    n > 10
      ? {}
      : {
          f: {
            kind: 'solid',
            solid: {
              form: 'prism',
              section: Array.from({ length: n }, (_, i) =>
                onCircle(3, -90 - 180 / n + (360 / n) * i),
              ),
              length: 8,
            },
          },
          c: says(`${n} planes along the prism and one across it`),
        },
  t258: ([w]) => ({
    f: rectangle(18, 5, [{ of: 'BC', text: `${w}h` }]),
    c: says(`area divided by ${w}h`),
  }),
  t313: ([n]) => ({ f: inCircle(n), c: says(`${n} equal angles at the centre`) }),
  t320: ([a]) => {
    const r = r2((4 * a) / (2 * Math.PI));
    return {
      f: cm({
        scale: 'sketch',
        parts: [
          { shape: 'rectangle', width: a, height: a },
          { shape: 'circle', radius: r, at: [r2(a * 1.5 + r), a / 2] },
        ],
        lengths: [{ of: 'AB' }],
        round: [{ part: 1, show: 'radius', text: 'r' }],
      }),
      c: says(`the wire is 4*${a} cm long`),
    };
  },
  t203: ([c, p, k]) => {
    const image = [0, 1].map((i) => c[i] + k * (p[i] - c[i]));
    return {
      f: onGrid([c, p], { points: [{ at: c, name: 'centre' }, { at: p }] }, [image]),
      c: says(`the image is (${image.join(', ')})`),
    };
  },
  t345: ([x, y, c]) => ({
    f: onGrid(
      [[x, y]],
      {
        points: [{ at: [x, y], name: 'P' }, { at: [0, 0], name: 'O' }, { at: [0, -c] }],
      },
      [
        [-x, -y],
        [x, y - 2 * c],
        [0, -c],
      ],
    ),
    c: says(`Q is (${x}, ${y - 2 * c})`),
  }),
  t346: ([x, y, k, a, b]) => ({
    f: onGrid(
      [[x, y]],
      {
        points: [{ at: [x, y], name: 'P' }],
        lines: [{ m: 0, c: k, name: `y = ${k}`, style: 'mirror' }],
      },
      [
        [x, 2 * k - y],
        [x + a, 2 * k - y + b],
      ],
    ),
    c: says(`the final point is (${x + a}, ${2 * k - y + b})`),
  }),
  t340: ([, n, , d]) => ({
    f: sketch({
      parts: [
        {
          shape: 'rectangle',
          width: 9,
          height: 5,
          // C is below M or above it, as in the question.
          names: d < n ? ['B', 'C', 'D', 'A'] : ['A', 'B', 'C', 'D'],
        },
      ],
      points: [{ name: 'M', on: 'BD', ratio: 0.5 }],
      lines: [{ from: 'B', to: 'D' }],
      names_shown: true,
    }),
    c: says('M is in the middle of BD, so also of AC'),
  }),
};

/** The template with its picture, when it has one here. */
export function withPicture(t) {
  const picture = PICTURES[t.id];
  return picture ? { ...t, make: (v) => ({ ...t.make(v), ...picture(v) }) } : t;
}
