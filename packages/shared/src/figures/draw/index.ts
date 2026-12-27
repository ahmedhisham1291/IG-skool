import { drawBars, drawFrequency, drawLine, drawPie, drawScatter, drawSpinner } from './charts.ts';
import { drawGrid } from './grid.ts';
import { drawBearings } from './bearings.ts';
import { drawLines } from './lines.ts';
import { drawBricks, drawMachine, drawTree } from './trees.ts';
import { drawNet, drawViews } from './net.ts';
import { drawFamily, drawOutcomes, drawPattern, drawStrips, drawVenn } from './sets.ts';
import { drawShape } from './shape.ts';
import { drawSolid } from './solid.ts';
import { drawNumberLine, drawStem, drawTable } from './tables.ts';
import { Pen } from '../pen.ts';
import type { DrawOptions, Scene } from '../scene.ts';
import type { DrawnFigure, DrawnSingle } from '../schema/drawn.ts';

function drawOne(f: DrawnSingle, o: DrawOptions): Scene {
  const pen = new Pen(o);
  switch (f.kind) {
    case 'grid':
      return drawGrid(f, pen);
    case 'bars':
      return drawBars(f, pen);
    case 'frequency':
      return drawFrequency(f, pen);
    case 'line':
      return drawLine(f, pen);
    case 'pie':
      return drawPie(f, pen);
    case 'scatter':
      return drawScatter(f, pen);
    case 'stem':
      return drawStem(f, pen);
    case 'table':
      return drawTable(f, pen);
    case 'number_line':
      return drawNumberLine(f, pen);
    case 'shape':
      return drawShape(f, pen);
    case 'lines':
      return drawLines(f, pen);
    case 'bearings':
      return drawBearings(f, pen);
    case 'solid':
      return drawSolid(f, pen);
    case 'net':
      return drawNet(f, pen);
    case 'views':
      return drawViews(f, pen);
    case 'tree':
      return drawTree(f, pen);
    case 'machine':
      return drawMachine(f, pen);
    case 'spinner':
      return drawSpinner(f, pen);
    case 'strips':
      return drawStrips(f, pen);
    case 'pattern':
      return drawPattern(f, pen);
    case 'outcomes':
      return drawOutcomes(f, pen);
    case 'family':
      return drawFamily(f, pen);
    case 'venn':
      return drawVenn(f, pen);
    case 'bricks':
      return drawBricks(f, pen);
  }
}

export interface PanelScene {
  label: string | null;
  scene: Scene;
}
/** Space between two panels side by side, in points. */
const PANEL_GAP = 16;

/** Draws a figure. Each panel is its own scene; two columns fall to one when the text is large. */
export function drawFigure(
  f: DrawnFigure,
  o: DrawOptions,
): { columns: 1 | 2; panels: PanelScene[] } {
  if (!('panels' in f))
    return { columns: 1, panels: [{ label: null, scene: drawOne(f.figure, o) }] };
  const columns = f.columns === 2 && o.fontScale <= 1.3 ? 2 : 1;
  const width = columns === 2 ? (o.width - PANEL_GAP) / 2 : o.width;
  return {
    columns,
    panels: f.panels.map((p) => ({ label: p.label, scene: drawOne(p.figure, { ...o, width }) })),
  };
}
