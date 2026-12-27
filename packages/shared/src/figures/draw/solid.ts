import { add, mid, mul, polar, sub } from '../geometry.ts';
import { rightAngle, sideLabel, sketchNote } from '../marks.ts';
import type { Pen } from '../pen.ts';
import { type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import { EDGE, fit, HIDDEN, INNER } from '../solids.ts';
import { drawCubes } from './cubes.ts';

type F = DrawnOf<'solid'>;
type S = F['solid'];
type P3 = readonly [number, number, number];

// One projection for every solid: the front face in its true shape, depth going back to the right
// at 35 degrees and a little over half its length.
const TILT = 35;
const oblique = ([x, y, z]: P3): Point => add([x, y], polar([0, 0], z * 0.55, TILT));
const beside = (pen: Pen, p: Point, text: string, side: 1 | -1 = 1) =>
  pen.text([p[0] + side * (textWidth(text, pen.font) / 2 + 6), p[1]], text, { halo: true });

const done = (f: F, pen: Pen, height: number): Scene =>
  pen.scene(f.sketch ? sketchNote(pen, height) : height);

export function drawSolid(f: F, pen: Pen): Scene {
  const s = f.solid;
  switch (s.form) {
    case 'cubes':
      return drawCubes(s, pen);
    case 'cylinder':
    case 'cone':
    case 'sphere':
      return drawRound(s, f, pen);
    case 'square_pyramid':
    case 'triangular_pyramid':
      return drawPyramid(s, f, pen);
    default:
      return drawPrism(s, f, pen);
  }
}

function drawPrism(
  s: Extract<S, { form: 'cuboid' | 'triangular_prism' | 'prism' }>,
  f: F,
  pen: Pen,
): Scene {
  const section: Point[] =
    s.form === 'cuboid'
      ? [
          [0, 0],
          [s.width, 0],
          [s.width, s.height],
          [0, s.height],
        ]
      : s.form === 'triangular_prism'
        ? [
            [0, 0],
            [s.base, 0],
            [s.apex, s.height],
          ]
        : [...s.section];
  const L = s.form === 'cuboid' ? s.depth : s.length;
  const front = section.map((p) => oblique([p[0], p[1], 0]));
  const back = section.map((p) => oblique([p[0], p[1], L]));
  const { to, height } = fit(pen, [...front, ...back], 185, pen.font * 4.4);
  const [A, B] = [front.map(to), back.map(to)];
  const n = section.length;
  const at = (l: Point[], i: number): Point => l[(i + n) % n] ?? [0, 0];
  const c = mul(A.concat(B).reduce(add, [0, 0]), 1 / (2 * n));
  // A side face is seen when it looks up or to the right; the front face hides what is behind it.
  const seen = section.map((p, i) => {
    const q = at(section, i + 1);
    return (
      (q[1] - p[1]) * Math.cos((TILT * Math.PI) / 180) -
        (q[0] - p[0]) * Math.sin((TILT * Math.PI) / 180) >
      1e-9
    );
  });
  section.forEach((_, i) => {
    const far = [at(B, i), at(B, i + 1)] as const;
    if (!seen[i]) pen.line(...far, HIDDEN);
    if (!seen[i] && !seen[(i + n - 1) % n]) pen.line(at(A, i), at(B, i), HIDDEN);
  });
  pen.shape(A, { ...EDGE, fill: f.shade === 'section' ? 'fill2' : 'fill1' });
  // Seen faces, the farthest first, so that a step or a notch covers what it should.
  section
    .map((_, i) => i)
    .filter((i) => seen[i])
    .sort(
      (i, j) =>
        mid(at(section, i), at(section, i + 1))[0] - mid(at(section, j), at(section, j + 1))[0],
    )
    .forEach((i) =>
      pen.shape([at(A, i), at(A, i + 1), at(B, i + 1), at(B, i)], { ...EDGE, fill: 'paper' }),
    );
  pen.shape(A, { ...EDGE, fill: 'none' });
  const put = (k: keyof F['show'], a: Point, b: Point) => {
    const t = f.show[k];
    if (t) sideLabel(pen, a, b, c, t);
  };
  if (s.form === 'cuboid') {
    const [w, h, d] = [s.width, s.height, s.depth];
    if (f.shade.startsWith('plane')) {
      const plane: P3[] =
        f.shade === 'plane_across'
          ? [
              [w / 2, 0, 0],
              [w / 2, h, 0],
              [w / 2, h, d],
              [w / 2, 0, d],
            ]
          : f.shade === 'plane_along'
            ? [
                [0, 0, d / 2],
                [w, 0, d / 2],
                [w, h, d / 2],
                [0, h, d / 2],
              ]
            : [
                [0, h / 2, 0],
                [w, h / 2, 0],
                [w, h / 2, d],
                [0, h / 2, d],
              ];
      pen.shape(
        plane.map((p) => to(oblique(p))),
        { fill: 'fill2', tone: 'accent' },
      );
    }
    put('width', at(A, 0), at(A, 1));
    put('height', at(A, 0), at(A, 3));
    put('depth', at(A, 1), at(B, 1));
    return done(f, pen, height);
  }
  put('length', at(A, 1), at(B, 1));
  if (s.form === 'prism') {
    for (const l of s.sides) {
      const [p, q] = [at(A, l.side), at(A, l.side + 1)];
      // A side with a face behind it is labelled from inside the cross-section, clear of that face.
      const out: Point = [-(q[1] - p[1]), q[0] - p[0]];
      sideLabel(pen, p, q, add(mid(p, q), mul(out, seen[l.side] ? 1 : -1)), l.text);
    }
    return done(f, pen, height);
  }
  put('base', at(A, 0), at(A, 1));
  put('slope', at(A, 0), at(A, 2));
  const t = f.show['height'];
  if (s.apex === 0) {
    rightAngle(pen, at(A, 0), at(A, 1), at(A, 2));
    if (t) sideLabel(pen, at(A, 0), at(A, 2), c, t);
  } else if (t) {
    const foot = to([s.apex, 0]);
    pen.line(foot, at(A, 2), INNER);
    rightAngle(pen, foot, at(A, 1), at(A, 2));
    // Low beside the dashed line where the triangle is wide enough: left, clear of the right-angle
    // mark, or right. Else outside on the left with arrows, so that no edge runs through it.
    const tall = foot[1] - at(A, 2)[1];
    const needs = textWidth(t, pen.font) + 12;
    if ((foot[0] - at(A, 0)[0]) * 0.72 > needs) beside(pen, [foot[0], foot[1] - tall * 0.2], t, -1);
    else if ((at(A, 1)[0] - foot[0]) * 0.55 > needs || f.show['slope'])
      beside(pen, [foot[0], foot[1] - tall * 0.36], t);
    else {
      const x = Math.min(at(A, 0)[0], at(A, 2)[0]);
      sideLabel(pen, [x, foot[1]], [x, at(A, 2)[1]], c, t, true);
    }
  }
  return done(f, pen, height);
}

function drawRound(s: Extract<S, { form: 'cylinder' | 'cone' | 'sphere' }>, f: F, pen: Pen): Scene {
  const flat = 0.28;
  const h = s.form === 'sphere' ? 0 : s.height;
  const r = s.radius;
  const box: Point[] =
    s.form === 'sphere'
      ? [
          [-r, -r],
          [r, r],
        ]
      : [
          [-r, -r * flat],
          [r, h + (s.form === 'cylinder' ? r * flat : 0)],
        ];
  const { to, height, k } = fit(pen, box, 180, pen.font * 4.7);
  const [top, foot] = [to([0, h]), to([0, 0])];
  const [rx, ry] = [r * k, r * k * flat];
  const half = (c: Point, sweep: 0 | 1) =>
    `M${c[0] - rx} ${c[1]}A${rx} ${ry} 0 0 ${sweep} ${c[0] + rx} ${c[1]}`;
  const rad = f.show['radius'];
  const dia = f.show['diameter'];
  const tall = f.show['height'];
  if (s.form === 'sphere') {
    pen.disc(foot, rx, { ...EDGE, fill: 'fill1' });
    pen.path(half(foot, 1), HIDDEN);
    pen.path(half(foot, 0), { w: 1.25 });
  } else if (s.form === 'cylinder') {
    pen.path(`${half(foot, 0)}L${top[0] + rx} ${top[1]}L${top[0] - rx} ${top[1]}Z`, {
      tone: 'none',
      fill: 'fill1',
      w: 0,
    });
    pen.path(`${half(top, 1)}A${rx} ${ry} 0 0 1 ${top[0] - rx} ${top[1]}`, {
      ...EDGE,
      fill: f.shade === 'section' ? 'fill2' : 'paper',
    });
  } else pen.path(`${half(foot, 0)}L${top[0]} ${top[1]}Z`, { tone: 'none', fill: 'fill1', w: 0 });
  if (s.form !== 'sphere') {
    pen.path(half(foot, 1), HIDDEN);
    pen.path(half(foot, 0), EDGE);
    for (const d of [-rx, rx])
      pen.line(s.form === 'cone' ? top : [top[0] + d, top[1]], [foot[0] + d, foot[1]], EDGE);
    if (tall && s.form === 'cone') {
      pen.line(top, foot, INNER);
      beside(pen, mid(top, foot), tall);
    } else if (tall)
      sideLabel(pen, [top[0] + rx, top[1]], [foot[0] + rx, foot[1]], mid(top, foot), tall, true);
  }
  const face = s.form === 'cylinder' ? top : foot;
  if (rad) {
    pen.line(face, [face[0] + rx, face[1]], { w: 1.25 });
    pen.disc(face, 2.5);
    if (s.form === 'cylinder') pen.text([face[0] + rx / 2, face[1] - ry - pen.font * 0.8], rad);
    else
      pen.text(
        [face[0] + rx / 2, face[1] + (s.form === 'cone' ? ry + pen.font * 0.9 : -pen.font * 0.8)],
        rad,
        { halo: true },
      );
  }
  if (dia)
    sideLabel(pen, [face[0] - rx, face[1] - ry], [face[0] + rx, face[1] - ry], foot, dia, true);
  return done(f, pen, height);
}

function drawPyramid(
  s: Extract<S, { form: 'square_pyramid' | 'triangular_pyramid' }>,
  f: F,
  pen: Pen,
): Scene {
  const b = s.base;
  const square = s.form === 'square_pyramid';
  // The triangular base has its front side along the bottom and its third corner behind.
  const deep = (b * Math.sqrt(3)) / 2;
  const base: P3[] = square
    ? [
        [0, 0, 0],
        [b, 0, 0],
        [b, 0, b],
        [0, 0, b],
      ]
    : [
        [0, 0, 0],
        [b, 0, 0],
        [b / 2, 0, deep],
      ];
  const m: P3 = square ? [b / 2, 0, b / 2] : [b / 2, 0, deep / 3];
  const { to, height } = fit(
    pen,
    [...base, [m[0], s.height, m[2]] as P3].map(oblique),
    190,
    pen.font * 3.9,
  );
  const q = base.map((p) => to(oblique(p)));
  const P = to(oblique([m[0], s.height, m[2]]));
  const M = to(oblique(m));
  const g = (i: number): Point => q[i] ?? M;
  const last = q.length - 1;
  pen.shape([g(0), g(1), P], { tone: 'none', fill: 'fill1', w: 0 });
  pen.line(g(last), g(0), HIDDEN);
  pen.line(g(last), P, square ? HIDDEN : EDGE);
  if (square) pen.line(g(last), g(2), HIDDEN);
  else pen.line(g(1), g(2), EDGE);
  for (const [x, y] of [
    [g(0), g(1)],
    [g(0), P],
    [g(1), P],
    ...(square
      ? [
          [g(1), g(2)],
          [g(2), P],
        ]
      : []),
  ] as [Point, Point][])
    pen.line(x, y, EDGE);
  const t = f.show['base'];
  if (t) {
    sideLabel(pen, g(0), g(1), P, t);
    if (square) sideLabel(pen, g(1), g(2), g(0), t);
  }
  const h = f.show['height'];
  if (h) {
    pen.line(M, P, INNER);
    beside(pen, add(M, mul(sub(P, M), 0.4)), h);
  }
  const l = f.show['slant'];
  if (l) {
    const e = mid(g(0), g(1));
    pen.line(e, P, INNER);
    rightAngle(pen, e, g(0), P);
    beside(pen, add(e, mul(sub(P, e), 0.34)), l, 1);
  }
  return done(f, pen, height);
}
