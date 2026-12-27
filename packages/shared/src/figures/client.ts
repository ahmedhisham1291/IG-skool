// A figure on its way to a client: strict where it leaves the server, lenient where a phone reads it.
import { z } from 'zod';
import { type DrawnFigure, drawnFigureSchema } from './schema/drawn.ts';

/**
 * The stored figure when it is a drawn form, else null. The functions send only what this returns:
 * an author's form, or a field nobody knows, stays on the server whatever a row holds.
 */
export function readDrawnFigure(stored: unknown): DrawnFigure | null {
  if (stored === null || stored === undefined) return null;
  const parsed = drawnFigureSchema.safeParse(stored);
  return parsed.success ? parsed.data : null;
}

/**
 * A kind this version of the app cannot draw: it shows "Update the app to see this picture". The
 * functions also send it for a stored figure they may not send (unreadable, or switched off).
 */
export const UNKNOWN_FIGURE = { unknown: true } as const;
export type ClientFigure = DrawnFigure | typeof UNKNOWN_FIGURE;
/** What a client reads: a newer figure never fails the attempt it comes with. */
export const clientFigureSchema: z.ZodType<ClientFigure, unknown> = z
  .unknown()
  .transform((value) => readDrawnFigure(value) ?? UNKNOWN_FIGURE);
