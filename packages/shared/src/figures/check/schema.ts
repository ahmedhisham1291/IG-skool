// `figure_check`: what to work out from a figure, so that CI can compare it with the answer key
// (docs/adr/0135, "Correct against the key"). `by_eye` says why a machine cannot judge.
import { z } from 'zod';
import { n, pt } from '../schema/fields.ts';

const word = z.string().trim().min(1).max(40);
const index = z.number().int().min(0).max(11);
/** The panel looked at, by its label; left out for a single figure. */
const panel = word.optional();
const measure = <K extends string, S extends z.ZodRawShape>(kind: K, more: S) =>
  z.strictObject({ measure: z.literal(kind), panel, ...more });
const bare = <K extends string>(kind: K) => measure(kind, {});

const measures = z.discriminatedUnion('measure', [
  // Grid
  measure('midpoint', { of: z.tuple([word, word]) }),
  measure('gradient', { of: index }),
  measure('y_intercept', { of: index }),
  measure('flat_length', { of: index }),
  // Charts
  measure('total', { series: word.optional() }),
  measure('value', { at: word, series: word.optional() }),
  measure('difference', { at: word }),
  measure('greatest_rise', { from: word, series: word.optional() }),
  measure('greatest_fall', { from: word, series: word.optional() }),
  measure('frequency_from', { at: n }),
  measure('frequency_below', { at: n }),
  measure('modal_class', { edges: pt, of: word.optional() }),
  measure('sector_angle', { of: word }),
  measure('sector_of_total', { of: word, total: n }),
  measure('correlation', {
    sign: z.enum(['positive', 'negative', 'none']),
    at_least: z.number().min(0).max(1).default(0.8),
  }),
  measure('line_at', { x: n, of: index.default(0) }),
  measure('furthest_from_line', { x: n }),
  bare('median'),
  bare('range'),
  bare('mode'),
  bare('mean'),
  bare('grouped_mean'),
  measure('cell', { row: index, column: index }),
  measure('share_of_cells', { value: word }),
  bare('smallest_integer'),
  bare('largest_integer'),
  measure('point', { of: word }),
  // Geometry
  bare('area'),
  bare('shaded_area'),
  bare('perimeter'),
  bare('volume'),
  bare('surface_area'),
  measure('angle', { of: word }),
  measure('length', { of: word }),
  measure('bearing', { from: word, to: word }),
  bare('distance_total'),
  bare('plan_squares'),
  bare('cubes'),
  bare('cubes_only_one_answer'),
  // Trees, machines, chance and patterns
  bare('factor_tree_gap'),
  measure('outcome_share', { of: z.array(word).min(1).max(2) }),
  measure('path_probability', { of: z.array(word).min(1).max(2) }),
  measure('output', { input: n }),
  measure('share_of_sectors', { names: z.array(word).min(1).max(12), times: n.optional() }),
  measure('pairs_with_sum', { value: n }),
  measure('brick', { row: index, column: index }),
  measure('strip_value', { of: word, when: z.strictObject({ of: word, is: n }) }),
  measure('strip_ratio', { of: word, to: word }),
  bare('shaded_share'),
  measure('pattern_term', { at: z.number().int().min(1).max(1000) }),
  bare('pattern_step'),
  bare('loop_share'),
  measure('outcomes_over', { value: n }),
  measure('outcomes_equal', { value: n }),
  measure('ancestors', { of: word }),
  measure('items_in', { of: word }),
]);

const shapes = { panel, of: word, to: word };
const facts = z.union([
  z.strictObject({
    transform: z.literal('reflection'),
    ...shapes,
    line: z.union([
      z.strictObject({ x: n }),
      z.strictObject({ y: n }),
      z.strictObject({ m: z.union([z.literal(1), z.literal(-1)]), c: n }),
    ]),
  }),
  z.strictObject({ transform: z.literal('translation'), ...shapes, vector: pt }),
  /** Anticlockwise, in degrees. */
  z.strictObject({
    transform: z.literal('rotation'),
    ...shapes,
    centre: pt,
    angle: z.number().min(-270).max(270),
  }),
  z.strictObject({ transform: z.literal('enlargement'), ...shapes, centre: pt, factor: n }),
  z.strictObject({ axis_from_zero: z.boolean(), panel }),
  z.strictObject({
    range: z.strictObject({
      from: n.nullable(),
      from_included: z.boolean().optional(),
      to: n.nullable(),
      to_included: z.boolean().optional(),
    }),
    panel,
  }),
  z.strictObject({
    pair: z.enum(['corresponding', 'alternate', 'vertically_opposite', 'on_a_line', 'interior']),
    of: z.tuple([word, word]),
    panel,
  }),
  z.strictObject({ folds_to_cube: word }),
  z.strictObject({ view: z.enum(['plan', 'front', 'side']), panel: word }),
  z.strictObject({ function: z.strictObject({ a: n.default(0), m: n, c: n }), panel }),
  z.strictObject({ pattern_rule: z.strictObject({ times: n, plus: n }), panel }),
  z.strictObject({ path: z.strictObject({ from: word, to: word }), panel }),
  z.strictObject({ by_eye: z.string().trim().min(3).max(200) }),
]);

export const figureCheckSchema = z.union([measures, facts]);
export type FigureCheck = z.output<typeof figureCheckSchema>;
export type Measure = z.output<typeof measures>;
export type Fact = Exclude<FigureCheck, Measure>;
export type MeasureOf<K extends Measure['measure']> = Extract<Measure, { measure: K }>;
