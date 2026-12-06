// Input validation with zod. The request schemas live in packages/shared and are strict objects,
// so unknown fields are refused.
import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';

/** Parses the input or throws bad_request naming the fields at fault (never their values). */
export function parseInput<S extends z.ZodType>(schema: S, value: unknown): z.infer<S> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields = [...new Set(result.error.issues.map((i) => i.path.join('.') || '(body)'))];
  throw new AppError('bad_request', `Check these fields: ${fields.join(', ')}.`);
}
