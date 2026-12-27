// The words a screen reader says for a figure (docs/adr/0135, "Read aloud"). They are written from the
// drawn form, so they can say only what is drawn: an unknown is "marked x".
import type { DrawnFigure, DrawnSingle } from '../schema/drawn.ts';
import {
  describeBars,
  describeFrequency,
  describeGrid,
  describeLine,
  describeNumberLine,
  describePie,
  describeScatter,
} from './charts.ts';
import {
  describeBearings,
  describeLines,
  describeNet,
  describeShape,
  describeSolid,
  describeViews,
} from './geometry.ts';
import {
  describeBricks,
  describeFamily,
  describeMachine,
  describeOutcomes,
  describePattern,
  describeSpinner,
  describeStem,
  describeStrips,
  describeTable,
  describeTree,
  describeVenn,
} from './sets.ts';

function describeOne(f: DrawnSingle): string {
  switch (f.kind) {
    case 'grid':
      return describeGrid(f);
    case 'bars':
      return describeBars(f);
    case 'frequency':
      return describeFrequency(f);
    case 'line':
      return describeLine(f);
    case 'pie':
      return describePie(f);
    case 'scatter':
      return describeScatter(f);
    case 'stem':
      return describeStem(f);
    case 'table':
      return describeTable(f);
    case 'number_line':
      return describeNumberLine(f);
    case 'shape':
      return describeShape(f);
    case 'lines':
      return describeLines(f);
    case 'bearings':
      return describeBearings(f);
    case 'solid':
      return describeSolid(f);
    case 'net':
      return describeNet(f);
    case 'views':
      return describeViews(f);
    case 'tree':
      return describeTree(f);
    case 'machine':
      return describeMachine(f);
    case 'spinner':
      return describeSpinner(f);
    case 'bricks':
      return describeBricks(f);
    case 'strips':
      return describeStrips(f);
    case 'pattern':
      return describePattern(f);
    case 'outcomes':
      return describeOutcomes(f);
    case 'family':
      return describeFamily(f);
    case 'venn':
      return describeVenn(f);
  }
}

export function describeFigure(f: DrawnFigure): string {
  if (!('panels' in f)) return describeOne(f.figure);
  return f.panels.map((p) => `${p.label}. ${describeOne(p.figure)}`).join(' ');
}
