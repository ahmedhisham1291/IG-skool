// The fields every figure is written with (docs/adr/0135). Every list, number and text of a figure is
// bounded, and a text is drawn as text: no markup can be written in it.
import { z } from 'zod';

export const n = z.number().min(-1e6).max(1e6);
export const pos = z.number().min(1e-3).max(1e6);
export const count = z.number().min(0).max(1e6);

/**
 * A text of at most `max` characters, counted before anything else is done with it: spaces around it
 * count, and a longer text goes no further.
 */
export const bounded = (max: number) =>
  z.string().refine((v) => v.length <= max, { message: `At most ${max} characters`, abort: true });

/** A drawn label: short plain text, never markup. */
const text = (max: number) =>
  bounded(max)
    .trim()
    .min(1)
    .regex(/^[^<>\\$&\p{C}]*$/u);
export const label = text(40);
export const short = text(16);
export const title = text(80).optional();
/** Table cells may hold inequality signs (`140 ≤ h < 150`); they are drawn as text, never parsed. */
export const cell = bounded(40)
  .trim()
  .min(1)
  .regex(/^[^\\$&\p{C}]*$/u);

/** The name of a point: `A`, `B′`. */
export const name = bounded(2).regex(/^[A-Z]['′]?$/);
/** Two names: the side from one to the other. */
export const pair = bounded(4).regex(/^[A-Z]['′]?[A-Z]['′]?$/);
/** Three names: the angle at the middle one. */
export const triple = bounded(6).regex(/^([A-Z]['′]?){3}$/);
export const pt = z.tuple([n, n]);
export const unit = z.enum(['mm', 'cm', 'm', 'km']);
/** `sketch` is really drawn out of scale and says so under the figure. */
export const scale = z.enum(['true', 'sketch']).default('true');
export const names = z.array(name).max(12);
export const ang = z.number().min(1).max(359);

/** An axis that starts above zero gets the books' zigzag, unless `zigzag` is false (a misleading chart). */
export const axis = z
  .strictObject({
    min: n,
    max: n,
    step: pos,
    label: label.optional(),
    zigzag: z.boolean().default(true),
  })
  .refine((a) => a.max > a.min && (a.max - a.min) / a.step <= 24.000001, {
    message: 'At most 24 steps on an axis',
  })
  .refine((a) => Math.abs(Math.round((a.max - a.min) / a.step) - (a.max - a.min) / a.step) < 1e-6, {
    message: 'The axis ends on a step',
  });
export type AxisField = z.output<typeof axis>;
/** On the axis, so that nothing is in the figure that is not on the picture. */
export const within = (a: AxisField, v: number) => v >= a.min - 1e-9 && v <= a.max + 1e-9;
export const OUTSIDE = { message: 'Every point and value must be on the axes' };
