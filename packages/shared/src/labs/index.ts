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

/**
 * The page with a style element of the given CSS (the bundled fonts) as the first thing in its
 * <head>. Call it before the app adds its policy, which must come first of all.
 */
export function withLabFonts(html: string, css: string): string {
  if (css === '' || /<\/style/i.test(css)) return html;
  const style = `<style>${css}</style>`;
  const at = headEnd(html);
  if (at < 0) return `${style}${html}`;
  return `${html.slice(0, at)}${style}${html.slice(at)}`;
}

/**
 * Where the first `<head>` or `<head ...>` tag ends, or -1. A plain scan, linear in the length
 * of the page, so a hostile page cannot make it slow.
 */
export function headEnd(html: string): number {
  const lower = html.toLowerCase();
  let from = 0;
  for (;;) {
    const open = lower.indexOf('<head', from);
    if (open < 0) return -1;
    const next = lower.charAt(open + 5);
    if (next === '>') return open + 6;
    if (/\s/.test(next)) {
      const close = lower.indexOf('>', open + 6);
      return close < 0 ? -1 : close + 1;
    }
    from = open + 5;
  }
}

/** Most steps a lab may report; a larger number is not a lab's progress. */
export const LAB_STEPS_MAX = 500;

/** Noughts and ones only: it is written into the page of a lab. */
export const labTasksSchema = z
  .string()
  .max(LAB_STEPS_MAX)
  .regex(/^[01]+$/);

function tasksAddUp(tasks: string, m: { done: number; total: number }): boolean {
  return tasks.length === m.total && [...tasks].filter((t) => t === '1').length === m.done;
}

/** The one message a lab may send: how many of its steps are done. */
export const labProgressMessageSchema = z
  .strictObject({
    type: z.literal('lab-progress'),
    done: z.number().int().min(0).max(LAB_STEPS_MAX),
    total: z.number().int().min(1).max(LAB_STEPS_MAX),
    /** Which questions are finished, 1 for each: a plain lab goes on where it stopped (docs/adr/0199). */
    tasks: labTasksSchema.optional(),
  })
  .refine((m) => m.done <= m.total, { message: 'done is more than total' })
  .refine((m) => m.tasks === undefined || tasksAddUp(m.tasks, m), {
    message: 'the tasks do not add up',
  });

export type LabProgress = { done: number; total: number; tasks?: string };

/** The functions of a kid's labs (docs/adr/0199). */
export const LAB_RPC = { kidLabs: 'kid_labs', save: 'save_lab_progress' } as const;

/** A row of kid_labs(p_kid): a lab the kid has begun. */
export const kidLabRow = z.object({
  lesson_id: z.uuid(),
  lab_slug: z.string(),
  /** The most questions done at once: Reset does not take them back. */
  done: z.number().int().min(0),
  total: z.number().int().min(1),
  tasks: labTasksSchema.nullable(),
  finished_at: z.string().nullable(),
});
export type KidLabRow = z.infer<typeof kidLabRow>;

/** Reads a message from a lab's page; anything but a valid `lab-progress` is null. Never throws. */
export function parseLabMessage(data: unknown): LabProgress | null {
  if (typeof data !== 'string' || data.length > 200 + LAB_STEPS_MAX) return null;
  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return null;
  }
  const parsed = labProgressMessageSchema.safeParse(json);
  if (!parsed.success) return null;
  const { done, total, tasks } = parsed.data;
  return tasks === undefined ? { done, total } : { done, total, tasks };
}
