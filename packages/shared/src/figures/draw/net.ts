import { add, len, polar } from '../geometry.ts';
import { sideLabel, sketchNote } from '../marks.ts';
import type { Pen } from '../pen.ts';
import { type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import { EDGE, fit, INNER } from '../solids.ts';

export function drawViews(f: DrawnOf<'views'>, pen: Pen): Scene {
  const cols = (rows: readonly string[]) => rows[0]?.length ?? 0;
  const gap = 26;
  const wide = f.views.reduce((t, v) => t + cols(v.rows), 0);
  const cell = Math.min(30, (pen.o.width - gap * (f.views.length - 1) - 8) / wide);
  const deep = Math.max(...f.views.map((v) => v.rows.length)) * cell;
  const named = f.views.some((v) => v.name);
  let x = (pen.o.width - wide * cell - gap * (f.views.length - 1)) / 2;
  for (const v of f.views) {
    const y = 4 + deep - v.rows.length * cell;
    v.rows.forEach((r, i) =>
      [...r].forEach((on, j) => {
        if (on === '#') pen.rect(x + j * cell, y + i * cell, cell, cell, { fill: 'fill1' });
      }),
    );
    if (v.name)
      pen.text([x + (cols(v.rows) * cell) / 2, deep + 8 + pen.font], v.name, { tone: 'muted' });
    x += cols(v.rows) * cell + gap;
  }
  return pen.scene(deep + (named ? pen.font * 2 + 6 : 10));
}

const rect = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
type Dim = keyof DrawnOf<'net'>['show'];
interface Mark {
  of: Dim;
  a: Point;
  b: Point;
  from: Point;
}

/** The faces of a net, the base first, and where its measures are written. */
function faces(s: Exclude<DrawnOf<'net'>['net'], { form: 'squares' }>): {
  faces: Point[][];
  marks: Mark[];
} {
  switch (s.form) {
    case 'cuboid': {
      const { width: w, height: h, depth: d } = s;
      return {
        faces: [
          rect(0, 0, w, h),
          rect(0, h, w, d),
          rect(0, -d, w, d),
          rect(0, h + d, w, h),
          rect(-d, 0, d, h),
          rect(w, 0, d, h),
        ],
        marks: [
          { of: 'width', a: [0, -d], b: [w, -d], from: [w / 2, 0] },
          { of: 'height', a: [w + d, 0], b: [w + d, h], from: [0, h / 2] },
          { of: 'depth', a: [w, h], b: [w, h + d], from: [0, h] },
        ],
      };
    }
    case 'triangular_prism': {
      const [a, b, c, L] = [
        s.base,
        len([s.base, 0], [s.apex, s.height]),
        len([0, 0], [s.apex, s.height]),
        s.length,
      ];
      return {
        faces: [
          rect(0, 0, L, a),
          rect(0, a, L, b),
          rect(0, -c, L, c),
          [
            [L, 0],
            [L, a],
            [L + s.height, s.apex],
          ],
          [
            [0, 0],
            [0, a],
            [-s.height, s.apex],
          ],
        ],
        marks: [
          { of: 'length', a: [0, -c], b: [L, -c], from: [L / 2, 0] },
          { of: 'base', a: [L, 0], b: [L, a], from: [2 * L, a / 2] },
          { of: 'slope', a: [0, a], b: [0, a + b], from: [L, a] },
        ],
      };
    }
    case 'square_pyramid': {
      const [b, l] = [s.base, s.slant];
      return {
        faces: [
          rect(0, 0, b, b),
          [
            [0, 0],
            [b, 0],
            [b / 2, -l],
          ],
          [
            [0, b],
            [b, b],
            [b / 2, b + l],
          ],
          [
            [0, 0],
            [0, b],
            [-l, b / 2],
          ],
          [
            [b, 0],
            [b, b],
            [b + l, b / 2],
          ],
        ],
        marks: [{ of: 'base', a: [0, 0], b: [b, 0], from: [b / 2, -b] }],
      };
    }
    case 'triangular_pyramid': {
      const b = s.base;
      const t = polar([0, 0], b, 60);
      return {
        faces: [
          [[b, 0], t, add(t, [b, 0])],
          [[0, 0], [b, 0], t],
          [[b, 0], [2 * b, 0], add(t, [b, 0])],
          [t, add(t, [b, 0]), add(t, polar([0, 0], b, 60))],
        ],
        marks: [{ of: 'base', a: [0, 0], b: [b, 0], from: [b / 2, b] }],
      };
    }
    case 'cylinder': {
      const w = s.across;
      return {
        faces: [rect(0, 0, w, s.height)],
        marks: [{ of: 'height', a: [w, 0], b: [w, s.height], from: [0, s.height / 2] }],
      };
    }
  }
}

export function drawNet(f: DrawnOf<'net'>, pen: Pen): Scene {
  const s = f.net;
  if (s.form === 'squares') {
    const cols = Math.max(...s.rows.map((r) => r.length));
    const cell = Math.min(36, (pen.o.width - 8) / cols);
    const x0 = (pen.o.width - cols * cell) / 2;
    s.rows.forEach((r, i) =>
      [...r].forEach((ch, j) => {
        if (ch === '.') return;
        pen.rect(x0 + j * cell, 4 + i * cell, cell, cell, { fill: 'fill1' });
        if (ch !== '#')
          pen.text([x0 + (j + 0.5) * cell, 4 + (i + 0.5) * cell], ch, { weight: 500 });
      }),
    );
    return pen.scene(s.rows.length * cell + 8);
  }
  const { faces: all, marks } = faces(s);
  const extra: Point[] =
    s.form === 'cylinder'
      ? [
          [0, s.height + 2 * s.radius],
          [0, -2 * s.radius],
        ]
      : [];
  const { to, height, k } = fit(pen, [...all.flat(), ...extra], 230, pen.font * 3.8);
  all.forEach((p, i) => pen.shape(p.map(to), { fill: i === 0 ? 'fill1' : 'none', ...EDGE }));
  for (const m of marks) {
    const t = f.show[m.of];
    if (t) sideLabel(pen, to(m.a), to(m.b), to(m.from), t);
  }
  if (s.form === 'triangular_prism') {
    const t = f.show['height'];
    const [p, q] = [to([s.length, s.apex]), to([s.length + s.height, s.apex])];
    if (t) {
      pen.line(p, q, INNER);
      pen.text([q[0] + textWidth(t, pen.font) / 2 + 5, q[1]], t);
    }
  }
  if (s.form === 'square_pyramid') {
    const t = f.show['slant'];
    const [p, q] = [to([s.base / 2, s.base]), to([s.base / 2, s.base + s.slant])];
    if (t) {
      pen.line(p, q, INNER);
      pen.text([p[0] + textWidth(t, pen.font) / 2 + 5, p[1] * 0.72 + q[1] * 0.28], t, {
        halo: true,
      });
    }
  }
  if (s.form === 'cylinder') {
    const w = s.across;
    for (const y of [s.height + s.radius, -s.radius])
      pen.disc(to([w / 2, y]), s.radius * k, { fill: 'none', ...EDGE });
    const r = f.show['radius'];
    if (r) {
      const [c, e] = [
        to([w / 2, s.height + s.radius]),
        to([w / 2 + s.radius, s.height + s.radius]),
      ];
      pen.line(c, e, { w: 1.25 });
      pen.disc(c, 2.5);
      pen.text([e[0] + textWidth(r, pen.font) / 2 + 6, e[1]], r);
    }
    const x = f.show['across'];
    if (x) pen.text(add(to([w * 0.82, 0]), [0, pen.font]), x);
  }
  return pen.scene(f.sketch ? sketchNote(pen, height) : height);
}
