// The fields of the drawn form: proportions and texts ready to print (drawn.ts).
import { z } from 'zod';
import { bounded } from './fields.ts';

/** The longest side of a drawing in proportions. */
export const FULL = 1000;
export const part = z
  .number()
  .min(-4 * FULL)
  .max(4 * FULL);
export const spotAt = z.tuple([part, part]);
export const size = z
  .number()
  .positive()
  .max(4 * FULL);
/** Really drawn out of scale; "Not drawn to scale" stands under the figure. */
export const sketch = z.boolean();
export const written = bounded(40)
  .min(1)
  .regex(/^[^<>\\$&\p{C}]*$/u);
