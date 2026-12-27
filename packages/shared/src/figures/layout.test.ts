// The overlap check, and the three open points of docs/adr/0135.
import { describe, expect, it } from 'vitest';
import { crosses, overlap, textBox } from './boxes.ts';
import { drawFigure } from './draw/index.ts';
import { layoutProblems } from './layout.ts';
import type { FigureInput } from './schema/index.ts';
import type { Scene, TextItem } from './scene.ts';
import { holdUnits, wrap } from './scene.ts';
import { draw, example, RAW } from '../../test/figures.ts';

const sceneOf = (figure: FigureInput, fontScale = 1, width = 312): Scene => {
  const [panel] = drawFigure(draw(figure), { width, fontScale }).panels;
  if (!panel) throw new Error('no panel');
  return panel.scene;
};
const texts = (s: Scene) => s.items.filter((i): i is TextItem => i.t === 'text');
const named = (s: Scene, text: string) => {
  const found = texts(s).find((t) => t.text === text);
  if (!found) throw new Error(`"${text}" is not drawn`);
  return textBox(found);
};

describe('the drawing', () => {
  it('keeps the height of a small prism clear of its edges', () => {
    for (const fontScale of [1, 1.6]) {
      const s = sceneOf(example('solid-prism-volume').figure as FigureInput, fontScale);
      const box = named(s, '4 cm');
      const edges = s.items.flatMap((i) => {
        if (i.t !== 'path' || i.stroke !== 'ink') return [];
        const at = [...i.d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(
          (m) => [Number(m[1]), Number(m[2])] as const,
        );
        return at.slice(1).map((q, k) => [at[k] ?? q, q] as const);
      });
      expect(edges.length).toBeGreaterThan(5);
      expect(edges.filter((e) => crosses(e, box))).toEqual([]);
    }
  });
  it('has only finite numbers, at every width and size', () => {
    for (const q of RAW)
      for (const width of [140, 264, 312, 600])
        for (const fontScale of [1, 2]) {
          const json = JSON.stringify(
            drawFigure(draw(q.figure as FigureInput), { width, fontScale }),
          );
          expect(json, `${q.ref} ${width}`).not.toMatch(/NaN|Infinity|null,"y"|"x":null/);
        }
  });
  it('writes "Not drawn to scale" under a sketch, and only there', () => {
    const said = (ref: string) =>
      texts(sceneOf(example(ref).figure as FigureInput)).some(
        (t) => t.text === 'Not drawn to scale',
      );
    for (const ref of [
      'shape-exterior',
      'pie-missing-angle',
      'lines-point',
      'bearing-back',
      'net-cylinder-length',
    ])
      expect(said(ref), ref).toBe(true);
    for (const ref of ['shape-trapezium', 'pie-number', 'bearing-journey', 'net-prism-surface'])
      expect(said(ref), ref).toBe(false);
  });
});

describe('the overlap check', () => {
  it('finds texts on each other and texts that leave the frame', () => {
    const at = (x: number, name: string) => ({ at: x, name });
    const crowded: FigureInput = {
      kind: 'number_line',
      axis: { min: 0, max: 10, step: 1 },
      points: [at(5, 'Monday'), at(5.5, 'Tuesday')],
    };
    expect(layoutProblems(draw(crowded)).join('\n')).toContain('"Monday" lies on "Tuesday"');
    const wide: FigureInput = { ...crowded, points: [at(0, 'A long name here')] };
    expect(layoutProblems(draw(wide)).join('\n')).toContain('runs to the edge');
  });

  it.each([1, 1.6])(
    'open point 1: names stay off the card edge and off angle labels, at %f',
    (size) => {
      const s = sceneOf(example('bearing-journey').figure as FigureInput, size);
      for (const name of ['Harbour', 'Island', 'Lighthouse']) {
        const box = named(s, name);
        expect(box.x0).toBeGreaterThanOrEqual(2);
        expect(box.x1).toBeLessThanOrEqual(s.width - 2);
        for (const label of ['060°', '150°', '8 km', '6 km'])
          expect(overlap(box, named(s, label), 2)).toBe(false);
      }
    },
  );

  it('open point 2: no drawn line runs through a number of the axes', () => {
    const axis = { min: -5, max: 5, step: 1 };
    // Lines close to the origin, where the numbers are.
    for (const m of [0.5, 0.75, 1, 1.5, 2, -1, -0.5])
      for (const c of [-1, -0.5, 0, 0.5]) {
        const f: FigureInput = { kind: 'grid', x: axis, y: axis, lines: [{ m, c }] };
        expect(layoutProblems(draw(f)), `y = ${m}x + ${c}`).toEqual([]);
        const ticks = texts(sceneOf(f)).filter((t) => t.role === 'tick');
        // Most numbers stay, so the scale can be read.
        expect(ticks.length).toBeGreaterThan(14);
      }
  });

  it('open point 3: a unit stays with its number', () => {
    expect(wrap('Height of 12 cm in 5 minutes', 13, 60).join('|')).not.toMatch(/\d\|(cm|minutes)/);
    expect(holdUnits('Sara walks 3.5 km in 40 minutes, 20 °C')).toBe(
      'Sara walks 3.5\u00a0km in 40\u00a0minutes, 20\u00a0°C',
    );
    expect(holdUnits('from 3 to 5 more')).toBe('from 3 to 5 more');
    const table: FigureInput = {
      kind: 'table',
      rows: [
        ['Plant', 'Tallest height'],
        ['A', 'nearly 125 cm'],
        ['B', 'over 98 cm'],
      ],
    };
    const lines = texts(sceneOf(table, 1.6, 150)).map((t) => t.text);
    expect(lines).toContain('125\u00a0cm');
  });
});
