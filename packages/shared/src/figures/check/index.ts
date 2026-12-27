// Works the answer out of a figure's own numbers and compares it with the key (docs/adr/0135).
import type { AuthoredQuestion } from '../../lesson-pack/question.ts';
import { viewsOf } from '../compile/cubes.ts';
import { FigureError } from '../compile/text.ts';
import type { Figure, Single } from '../schema/index.ts';
import * as charts from './charts.ts';
import * as geometry from './geometry.ts';
import { keyProblem } from './key.ts';
import type { Fact, FigureCheck, Measure } from './schema.ts';
import * as sets from './sets.ts';
import { transform } from './transform.ts';
import { holds, need, only, refuse, type Worked } from './worked.ts';

function measured(f: Single, all: Single[], c: Measure): Worked {
  switch (c.measure) {
    case 'midpoint':
      return charts.midpoint(f, c);
    case 'gradient':
      return charts.gradient(f, c);
    case 'y_intercept':
      return charts.intercept(f, c);
    case 'flat_length':
      return charts.flatLength(f, c);
    case 'total':
      return charts.total(f, c);
    case 'value':
      return charts.value(f, c);
    case 'difference':
      return charts.difference(f, c);
    case 'greatest_rise':
    case 'greatest_fall':
      return charts.greatestStep(f, c);
    case 'frequency_from':
    case 'frequency_below':
      return charts.frequencySide(f, c);
    case 'modal_class':
      return charts.modalClass(f, c);
    case 'sector_angle':
    case 'sector_of_total':
      return charts.sector(f, c);
    case 'correlation':
      return charts.correlation(f, c);
    case 'line_at':
      return charts.lineAt(f, c);
    case 'furthest_from_line':
      return charts.outlier(f, c);
    case 'median':
    case 'range':
    case 'mode':
    case 'mean':
      return charts.average(f, c);
    case 'grouped_mean':
      return charts.groupedMean(f);
    case 'cell':
      return charts.cell(f, c);
    case 'share_of_cells':
      return charts.shareOfCells(f, c);
    case 'smallest_integer':
    case 'largest_integer':
      return charts.integerEnd(f, c);
    case 'point':
      return charts.pointAt(f, c);
    case 'area':
    case 'shaded_area':
      return geometry.area(f, c);
    case 'perimeter':
      return geometry.perimeter(f);
    case 'volume':
      return geometry.volume(f);
    case 'surface_area':
      return geometry.surface(f);
    case 'angle':
      return geometry.angle(f, c);
    case 'length':
      return geometry.length(f, c);
    case 'bearing':
      return geometry.bearing(f, c);
    case 'distance_total':
      return geometry.distance(f);
    case 'plan_squares':
      return geometry.planSquares(f);
    case 'cubes':
      return geometry.cubes(f);
    case 'cubes_only_one_answer':
      return geometry.onlyCubes(f);
    case 'factor_tree_gap':
      return sets.factorGap(f);
    case 'outcome_share':
      return sets.outcomeShare(f, c);
    case 'path_probability':
      return sets.pathProbability(f, c);
    case 'output':
      return sets.output(f, c);
    case 'share_of_sectors':
      return sets.sectorShare(f, c);
    case 'pairs_with_sum':
      return sets.pairsWithSum(all, c);
    case 'brick':
      return sets.brick(f, c);
    case 'strip_value':
      return sets.stripValue(f, c);
    case 'strip_ratio':
      return sets.stripRatio(f, c);
    case 'shaded_share':
      return sets.shadedShare(f);
    case 'pattern_term':
      return sets.patternTerm(f, c);
    case 'pattern_step':
      return sets.patternStep(f);
    case 'loop_share':
      return sets.loopShare(f);
    case 'outcomes_over':
    case 'outcomes_equal':
      return sets.outcomes(f, c);
    case 'ancestors':
      return sets.ancestors(f, c);
    case 'items_in':
      return sets.itemsIn(f, c);
  }
}

type Panels = Extract<Figure, { panels: unknown }>['panels'];
const panelsOf = (f: Figure): Panels =>
  'panels' in f ? f.panels : refuse('this check is for lettered panels');

/** The one net of the panels that folds into a cube. */
function foldingNet(f: Figure, label: string): Worked {
  const folding = panelsOf(f).filter((p) => {
    const { net } = only(p.figure, 'net');
    return net.form === 'squares' && geometry.folds(net.rows);
  });
  holds(
    folding.length === 1 && folding[0]?.label === label,
    `the nets that fold are ${folding.map((p) => p.label).join(', ') || 'none'}`,
  );
  return { text: label };
}
/** The one panel that shows a view of the cubes in another panel. */
function viewPanel(f: Figure, c: Extract<Fact, { view: string }>): Worked {
  const panels = panelsOf(f);
  const solid = need(
    panels.flatMap((p) =>
      p.figure.kind === 'solid' && p.figure.solid.form === 'cubes' ? [p.figure.solid] : [],
    )[0],
    'a shape made from cubes',
  );
  const wanted = viewsOf(solid.heights)[c.view].join('/');
  const showing = panels.filter(
    (p) =>
      p.figure.kind === 'views' &&
      p.figure.show.length === 1 &&
      p.figure.show.some(
        (k) => p.figure.kind === 'views' && viewsOf(p.figure.heights)[k].join('/') === wanted,
      ),
  );
  holds(
    showing.length === 1 && showing[0]?.label === c.panel,
    `the ${c.view} view is in ${showing.map((p) => p.label).join(', ') || 'no panel'}`,
  );
  return { text: c.panel };
}

function found(
  f: Single,
  c: Exclude<Fact, { folds_to_cube: string } | { view: string } | { by_eye: string }>,
): Worked {
  if ('transform' in c) return transform(f, c);
  if ('axis_from_zero' in c) return charts.axisFromZero(f, c.axis_from_zero);
  if ('range' in c) return charts.range(f, c.range);
  if ('pair' in c) return geometry.pairOf(f, c);
  if ('function' in c) return sets.mapping(f, c);
  return 'pattern_rule' in c ? sets.patternRule(f, c) : sets.pathTo(f, c);
}

function work(f: Figure, c: Exclude<FigureCheck, { by_eye: string }>): Worked {
  if ('folds_to_cube' in c) return foldingNet(f, c.folds_to_cube);
  if ('view' in c) return viewPanel(f, c);
  const all = 'panels' in f ? f.panels.map((p) => p.figure) : [f];
  const one =
    c.panel === undefined || !('panels' in f)
      ? all[0]
      : f.panels.find((p) => p.label === c.panel)?.figure;
  const single = need(one, `the panel ${c.panel ?? ''}`);
  return 'measure' in c ? measured(single, all, c) : found(single, c);
}

/** Null when the figure and the answer key agree; else what is wrong. */
export function figureKeyProblem(
  figure: Figure,
  check: FigureCheck,
  question: Pick<AuthoredQuestion, 'type' | 'answer_key' | 'options'>,
): string | null {
  if ('by_eye' in check) return null;
  try {
    return keyProblem(question, work(figure, check));
  } catch (error) {
    if (error instanceof FigureError) return error.message;
    throw error;
  }
}
