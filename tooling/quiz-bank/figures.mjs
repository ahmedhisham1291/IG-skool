// The pictures that several quiz templates share, as data (docs/question-figures/GUIDE.md).
export const DEG_UNITS = ['°', 'degrees'];

/** Two lines that cross; `marks` are [spot, letter or undefined for the size]. */
export const cross = (angle, marks, sketch = true) => ({
  kind: 'lines',
  ...(sketch ? { scale: 'sketch' } : {}),
  figure: {
    form: 'cross',
    angle,
    labels: marks.map(([spot, text]) => (text ? { spot, text } : { spot })),
  },
});
/** Two parallel lines and one across; `marks` are [line, spot, letter]. */
export const parallel = (angle, marks, sketch = true) => ({
  kind: 'lines',
  ...(sketch ? { scale: 'sketch' } : {}),
  figure: {
    form: 'parallel',
    angle,
    labels: marks.map(([line, spot, text]) => (text ? { line, spot, text } : { line, spot })),
  },
});
/** Angles on a line or round a point: sizes, or [size, letter]. */
export const around = (...angles) => ({
  kind: 'lines',
  scale: 'sketch',
  figure: {
    form: 'point',
    angles: angles.map((a) => (Array.isArray(a) ? { size: a[0], text: a[1] } : { size: a })),
  },
});
/** Triangle ABC on the line ABD, with the angles that are named (`{ BAC: true, DBC: 'x' }`). */
export const exterior = (left, right, angles, equal) => ({
  kind: 'shape',
  scale: 'sketch',
  parts: [
    {
      shape: 'triangle',
      given: { base: 6, left_angle: left, right_angle: right },
      names: ['A', 'B', 'C'],
    },
  ],
  points: [{ name: 'D', on: 'AB', ratio: 1.5 }],
  lines: [{ from: 'B', to: 'D' }],
  angles: Object.entries(angles).map(([at, text]) => (text === true ? { at } : { at, text })),
  ...(equal ? { equal: [equal] } : {}),
  names_shown: true,
});
/** A grid with straight paths: `x` and `y` are [min, max, step, label]. */
export const graph = (x, y, paths, more = {}) => {
  const axis = ([min, max, step, label]) => ({ min, max, step, ...(label ? { label } : {}) });
  return {
    kind: 'grid',
    square: false,
    x: axis(x),
    y: axis(y),
    paths: paths.map((p) => (Array.isArray(p) ? { points: p } : p)),
    ...more,
  };
};
/** A grid with straight lines y = mx + c drawn across it, on a square of -n to n. */
export const line = (m, c, n = 6) => ({
  kind: 'grid',
  x: { min: -n, max: n, step: 1 },
  y: { min: -n, max: n, step: 1 },
  lines: [{ m, c }],
});
/** An inequality on a number line: ends are [value, included] or null for an arrow. */
export const interval = (min, max, from, to) => {
  const end = (e) => (e ? { at: e[0], included: e[1] } : null);
  return {
    f: {
      kind: 'number_line',
      axis: { min, max, step: 1 },
      ranges: [{ from: end(from), to: end(to) }],
    },
    c: {
      range: {
        from: from?.[0] ?? null,
        ...(from ? { from_included: from[1] } : {}),
        to: to?.[0] ?? null,
        ...(to ? { to_included: to[1] } : {}),
      },
    },
    reads: true,
  };
};
export const bars = (title, cats, values, min, max, step, label) => ({
  kind: 'bars',
  title,
  categories: cats,
  y: { min, max, step, label, ...(min > 0 ? { zigzag: false } : {}) },
  series: [{ values }],
});
