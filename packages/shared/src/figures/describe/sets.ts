import { num } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';
import { list, partOfCircle, plural, say } from './words.ts';

const cell = (t: string | null | undefined) => t ?? 'empty';

export function describeTable(f: DrawnOf<'table'>): string {
  return say(
    `Table${f.title ? `: ${f.title}` : ''}, ${plural(f.rows.length, 'row')} and ${plural(f.rows[0]?.length ?? 0, 'column')}.`,
    ...f.rows.map((r, i) => `Row ${i + 1}: ${r.map(cell).join('; ')}.`),
  );
}

export function describeStem(f: DrawnOf<'stem'>): string {
  const leaves = (l: readonly number[] | undefined) =>
    l && l.length > 0 ? l.map(num).join(', ') : 'none';
  return say(
    `Stem-and-leaf diagram${f.title ? `: ${f.title}` : ''}.`,
    `Key: stem ${f.key.stem}, leaf ${f.key.leaf} means ${f.key.means}.`,
    ...f.stems.map((s, i) =>
      f.left
        ? `Stem ${s}. ${f.left_name ?? 'Left'}: ${leaves(f.left[i])}. ${f.right_name ?? 'Right'}: ${leaves(f.right[i])}.`
        : `Stem ${s}: ${leaves(f.right[i])}.`,
    ),
  );
}

export function describeTree(f: DrawnOf<'tree'>): string {
  const t = f.tree;
  if (t.form === 'factor') {
    const nodes = new Map<string, number | null>([['', t.root]]);
    const spoken = (v: number | null | undefined) =>
      v === null || v === undefined ? 'an empty circle' : num(v);
    const splits = t.splits.map((s) => {
      nodes.set(`${s.of}L`, s.into[0]).set(`${s.of}R`, s.into[1]);
      return `${spoken(nodes.get(s.of))} splits into ${spoken(s.into[0])} and ${spoken(s.into[1])}.`;
    });
    return say('Factor tree.', ...splits);
  }
  const branch = (b: { text: string | null; chance?: string | null | undefined }) =>
    `${b.text ?? 'blank'}${b.chance === undefined ? '' : `, ${b.chance ?? 'blank'}`}`;
  return say(
    `Tree diagram${t.heads ? `: ${t.heads.join(', then ')}` : ''}.`,
    ...t.branches.map(
      (b) => `${branch(b)}${b.next.length > 0 ? `; then ${list(b.next.map(branch))}` : ''}.`,
    ),
  );
}

export function describeMachine(f: DrawnOf<'machine'>): string {
  const m = f.machine;
  if (m.form === 'mapping')
    return say(
      `Mapping diagram, both number lines from ${num(m.from)} to ${num(m.to)}.`,
      `Arrows go ${list(m.arrows.map(([a, b]) => `from ${num(a)} to ${num(b)}`))}.`,
    );
  const steps = m.steps.map((s) => s ?? 'an empty box').join(', then ');
  return `Function machine${m.reverse ? ', running from right to left' : ''}: ${m.input}, then ${steps}, then ${m.output}.`;
}

export function describeSpinner(f: DrawnOf<'spinner'>): string {
  const total = f.sectors.reduce((t, s) => t + s.sweep, 0);
  const equal = f.sectors.every((s) => Math.abs(s.sweep - total / f.sectors.length) < 0.2);
  const size = (sweep: number) => (equal ? '' : ` (${partOfCircle(sweep / total)})`);
  return `Spinner with ${plural(f.sectors.length, equal ? 'equal sector' : 'sector')}: ${list(f.sectors.map((s) => `${s.name}${size(s.sweep)}`))}. The arrow points to ${f.sectors[f.pointer]?.name ?? ''}.`;
}

export const describeBricks = (f: DrawnOf<'bricks'>): string =>
  say(
    'Number pyramid of bricks, top row first.',
    ...f.rows.map((r, i) => `Row ${i + 1}: ${r.map(cell).join('; ')}.`),
  );

const FILL = { none: 'white', shaded: 'blue', second: 'brass' } as const;
export function describeStrips(f: DrawnOf<'strips'>): string {
  const long = (s: { parts: readonly { width: number }[] }) =>
    s.parts.reduce((t, p) => t + p.width, 0);
  return say(
    plural(f.strips.length, 'bar') + '.',
    ...f.strips.map((s, i) => {
      const equal = s.parts.every((p) => Math.abs(p.width - (s.parts[0]?.width ?? 0)) < 0.2);
      const parts = s.parts.map((p) => `${FILL[p.fill]}${p.text ? ` marked ${p.text}` : ''}`);
      const same =
        f.strips.length > 1 && Math.abs(long(s) - Math.max(...f.strips.map(long))) > 1
          ? ', shorter than the longest'
          : '';
      return `${s.name ?? `Bar ${i + 1}`}${same}: ${plural(s.parts.length, equal && s.parts.length > 1 ? 'equal part' : 'part')}, ${parts.join(', ')}.`;
    }),
  );
}

export function describePattern(f: DrawnOf<'pattern'>): string {
  const p = f.pattern;
  const colour: Record<string, string> = { a: 'blue', b: 'brass', c: 'white' };
  const name = (i: number) => `Pattern ${f.first + i}`;
  if (p.form === 'sticks') {
    const shape = { 3: 'triangle', 4: 'square', 6: 'hexagon' }[p.sides];
    return say(
      'Patterns made from matchsticks. Shapes side by side share one matchstick.',
      ...p.counts.map((c, i) => `${name(i)}: ${plural(c, shape)} in a row.`),
    );
  }
  return say(
    `Patterns made from ${p.shape === 'circle' ? 'circles' : 'square tiles'}.`,
    ...p.patterns.map(
      (rows, i) =>
        `${name(i)}: ${rows.map((r, k) => `row ${k + 1}: ${[...r].map((c) => colour[c] ?? 'gap').join(', ')}`).join('; ')}.`,
    ),
  );
}

export function describeOutcomes(f: DrawnOf<'outcomes'>): string {
  const shown = {
    cross: 'A cross at each outcome.',
    pair: 'Each outcome is written as a pair.',
    sum: 'Each outcome shows the sum.',
    product: 'Each outcome shows the product.',
  }[f.show];
  const point = ([i, j]: readonly [number, number]) => `${f.across[i] ?? ''} and ${f.up[j] ?? ''}`;
  return say(
    `Diagram of outcomes. Along the bottom${f.across_label ? `, ${f.across_label}` : ''}: ${list(f.across)}. Up the side${f.up_label ? `, ${f.up_label}` : ''}: ${list(f.up)}.`,
    shown,
    ...f.loops.map(
      (l) => `A loop goes round the outcomes from ${point(l.from)} to ${point(l.to)}.`,
    ),
  );
}

export const describeFamily = (f: DrawnOf<'family'>): string =>
  say(
    'Diagram of names joined by arrows.',
    ...f.links.map((l) => `${l.from} leads to ${l.to}${l.text ? `, marked ${l.text}` : ''}.`),
  );

export const describeVenn = (f: DrawnOf<'venn'>): string =>
  say(
    'Sets, each inside the one before it.',
    ...f.sets.map((s) => `${s.name}${s.items.length > 0 ? `: ${s.items.join('; ')}` : ''}.`),
  );
