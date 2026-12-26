import { drawBars, drawFrequency, drawLine, drawPie, drawScatter, drawSpinner } from './draw/charts.ts';
import { drawGrid } from './draw/grid.ts';
import { drawBearings, drawLines } from './draw/lines.ts';
import { drawBricks, drawMachine, drawTree } from './draw/trees.ts';
import { drawNet, drawViews } from './draw/net.ts';
import { drawFamily, drawOutcomes, drawPattern, drawStrips, drawVenn } from './draw/sets.ts';
import { drawShape } from './draw/shape.ts';
import { drawSolid } from './draw/solid.ts';
import { drawNumberLine, drawStem, drawTable } from './draw/tables.ts';
import { type DrawOptions, Pen, type Scene } from './scene.ts';
import type { Figure, Single } from './schema.ts';

export * from './schema.ts';
export * from './scene.ts';

export function drawOne(f: Single, o: DrawOptions): Scene {
  const pen = new Pen(o);
  switch (f.kind) {
    case 'grid': return drawGrid(f, pen);
    case 'bars': return drawBars(f, pen);
    case 'frequency': return drawFrequency(f, pen);
    case 'line': return drawLine(f, pen);
    case 'pie': return drawPie(f, pen);
    case 'scatter': return drawScatter(f, pen);
    case 'stem': return drawStem(f, pen);
    case 'table': return drawTable(f, pen);
    case 'number_line': return drawNumberLine(f, pen);
    case 'shape': return drawShape(f, pen);
    case 'lines': return drawLines(f, pen);
    case 'bearings': return drawBearings(f, pen);
    case 'solid': return drawSolid(f, pen);
    case 'net': return drawNet(f, pen);
    case 'views': return drawViews(f, pen);
    case 'tree': return drawTree(f, pen);
    case 'machine': return drawMachine(f, pen);
    case 'spinner': return drawSpinner(f, pen);
    case 'strips': return drawStrips(f, pen);
    case 'pattern': return drawPattern(f, pen);
    case 'outcomes': return drawOutcomes(f, pen);
    case 'family': return drawFamily(f, pen);
    case 'venn': return drawVenn(f, pen);
    case 'bricks': return drawBricks(f, pen);
  }
}

export interface PanelScene { label: string | null; scene: Scene }
/** Each panel is its own scene; two columns fall to one when the text is large. */
export function drawFigure(f: Figure, o: DrawOptions): { columns: 1 | 2; panels: PanelScene[] } {
  if (!('panels' in f)) return { columns: 1, panels: [{ label: null, scene: drawOne(f, o) }] };
  const columns = f.columns === 2 && o.fontScale <= 1.3 ? 2 : 1;
  const width = columns === 2 ? (o.width - 16) / 2 : o.width;
  return { columns, panels: f.panels.map((p) => ({ label: p.label, scene: drawOne(p.figure, { ...o, width }) })) };
}
