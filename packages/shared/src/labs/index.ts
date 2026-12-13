// Lesson labs (docs/adr/0034): an interactive page bundled with the apps for one lesson. A lesson
// names its lab by slug (`lessons.lab_slug`); the page itself comes from content/**/lab.html.

import { z } from 'zod';

import { LAB_SLUGS } from './slugs.generated.ts';

export { LAB_SLUGS };

/** `y<year>-<lesson folder>`, such as `y8-1-3-square-cube-roots`. The database checks the same. */
export const LAB_SLUG_PATTERN = /^y(?:7|8|9|10|11|12)-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const LAB_SLUG_MAX = 80;

export const labSlugSchema = z.string().max(LAB_SLUG_MAX).regex(LAB_SLUG_PATTERN, {
  message: 'Use y<year>-<lesson folder>, such as y8-1-3-square-cube-roots',
});

/** True when the apps carry a lab with this slug. */
export function isBundledLab(slug: string | null | undefined): slug is string {
  return typeof slug === 'string' && LAB_SLUGS.includes(slug);
}

/** Most steps a lab may report; a larger number is not a lab's progress. */
export const LAB_STEPS_MAX = 500;

/** The one message a lab may send: how many of its steps are done. */
export const labProgressMessageSchema = z
  .strictObject({
    type: z.literal('lab-progress'),
    done: z.number().int().min(0).max(LAB_STEPS_MAX),
    total: z.number().int().min(1).max(LAB_STEPS_MAX),
  })
  .refine((m) => m.done <= m.total, { message: 'done is more than total' });

export type LabProgress = { done: number; total: number };

/** Reads a message from a lab's page; anything but a valid `lab-progress` is null. Never throws. */
export function parseLabMessage(data: unknown): LabProgress | null {
  if (typeof data !== 'string' || data.length > 200) return null;
  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return null;
  }
  const parsed = labProgressMessageSchema.safeParse(json);
  return parsed.success ? { done: parsed.data.done, total: parsed.data.total } : null;
}
