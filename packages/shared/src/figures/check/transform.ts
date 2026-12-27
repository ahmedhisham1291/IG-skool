// The transformation that takes one shape of a grid onto another.
import type { Single } from '../schema/index.ts';
import type { Fact } from './schema.ts';
import { need, only, refuse, type Worked } from './worked.ts';

type T = Extract<Fact, { transform: string }>;
type P = readonly [number, number];

function moved(t: T): (p: P) => P {
  switch (t.transform) {
    case 'translation':
      return ([x, y]) => [x + t.vector[0], y + t.vector[1]];
    case 'enlargement':
      return ([x, y]) => [
        t.centre[0] + t.factor * (x - t.centre[0]),
        t.centre[1] + t.factor * (y - t.centre[1]),
      ];
    case 'rotation': {
      const a = (t.angle * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return ([x, y]) => {
        const [dx, dy] = [x - t.centre[0], y - t.centre[1]];
        return [t.centre[0] + c * dx - s * dy, t.centre[1] + s * dx + c * dy];
      };
    }
    case 'reflection': {
      const l = t.line;
      if ('x' in l) return ([x, y]) => [2 * l.x - x, y];
      if ('y' in l) return ([x, y]) => [x, 2 * l.y - y];
      // y = x + c or y = -x + c.
      return ([x, y]) => (l.m === 1 ? [y - l.c, x + l.c] : [l.c - y, l.c - x]);
    }
  }
}

/** What the right option says of it. */
function named(t: T): Worked {
  switch (t.transform) {
    case 'translation':
      return { numbers: [...t.vector], ordered: true };
    case 'enlargement':
      return { numbers: [t.factor, ...t.centre] };
    case 'rotation':
      return {
        numbers: [Math.abs(t.angle), ...t.centre],
        ...(Math.abs(t.angle) === 180
          ? {}
          : { turn: t.angle > 0 ? ('anticlockwise' as const) : ('clockwise' as const) }),
      };
    case 'reflection': {
      const l = t.line;
      if ('x' in l) return { text: `x=${l.x}` };
      if ('y' in l) return { text: `y=${l.y}` };
      return { text: `y=${l.m === 1 ? '' : '-'}x${l.c === 0 ? '' : l.c > 0 ? `+${l.c}` : l.c}` };
    }
  }
}

export function transform(f: Single, t: T): Worked {
  const { shapes } = only(f, 'grid');
  const [from, to] = [t.of, t.to].map(
    (n) =>
      need(
        shapes.find((s) => s.name === n),
        n,
      ).points,
  );
  const image = (from ?? []).map(moved(t));
  const same = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  const rest = [...(to ?? [])];
  for (const p of image) {
    const i = rest.findIndex((q) => same(p, q));
    if (i < 0) refuse(`the ${t.transform} does not take ${t.of} onto ${t.to}`);
    rest.splice(i, 1);
  }
  return rest.length === 0 ? named(t) : refuse(`${t.to} has more corners than ${t.of}`);
}
