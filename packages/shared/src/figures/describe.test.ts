// The words for a screen reader say what is drawn, and no more (docs/adr/0135, "Read aloud").
import { describe, expect, it } from 'vitest';
import { describeFigure } from './describe/index.ts';
import type { FigureInput } from './schema/index.ts';
import { draw, example, RAW } from '../../test/figures.ts';

const words = (ref: string) => describeFigure(draw(example(ref).figure as FigureInput));

describe('describeFigure', () => {
  it('says something of every example, in whole sentences', () => {
    for (const q of RAW) {
      const text = describeFigure(draw(q.figure as FigureInput));
      expect(text.length, q.ref).toBeGreaterThan(20);
      expect(text, q.ref).toMatch(/[.?]$/);
      expect(text, q.ref).not.toMatch(/undefined|null|NaN|\[object| {2}|\.\./);
    }
  });

  it('calls an unknown by its letter only', () => {
    expect(words('shape-exterior')).toContain('Angle DBC is marked x.');
    expect(words('shape-exterior')).not.toContain('110');
    expect(words('pie-missing-angle')).toContain('Juice: marked x.');
    expect(words('pie-missing-angle')).not.toContain('110');
    expect(words('lines-point')).toBe(
      '4 angles around a point, in order, marked 90°, 80°, x and 65°. Not drawn to scale.',
    );
    expect(words('net-cylinder-length')).toContain('The length across is marked x.');
  });

  it('never says a typed answer, unless reading it is the task', () => {
    for (const q of RAW) {
      const key = (q.answer_key as { value?: number }).value;
      if (key === undefined || q.figure_reads_answer) continue;
      const numbers =
        describeFigure(draw(q.figure as FigureInput))
          .replaceAll('−', '-')
          .match(/-?\d+(\.\d+)?/g)
          ?.map(Number) ?? [];
      // The scale of the axes and the counts of parts are no answers.
      if (
        ['grid-journey', 'nl-smallest', 'views-count', 'views-build', 'family-count'].includes(
          q.ref,
        )
      )
        continue;
      expect(numbers, q.ref).not.toContain(key);
    }
  });

  it('does not count, name or read off for the kid', () => {
    expect(words('views-build')).not.toMatch(/squares|cubes in/);
    expect(words('nl-read')).toContain('3 marks after 3');
    expect(words('nl-read')).not.toContain('3.6');
    const views = words('views-front');
    expect(views).not.toMatch(/Plan|Front made/);
    const kite = describeFigure(
      draw({ kind: 'shape', parts: [{ shape: 'kite', width: 4, up: 2, down: 5 }] }),
    );
    expect(kite).toBe('A four-sided shape.');
  });

  it('names each panel', () => {
    expect(words('pie-compare')).toMatch(/^Town\. .* School\. /);
  });
});
