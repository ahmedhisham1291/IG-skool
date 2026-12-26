// The `withdrawn` marker (docs/adr/0129): a lesson, a recap item or a chapter exam taken out of
// what kids see, from its own file in content/. The publishing runs keep it a draft on every
// project until the marker is removed; nothing of it is deleted.
import { z } from 'zod';

export const WITHDRAWN_REASON_MAX = 300;

export const withdrawnSchema = z.strictObject({
  /**
   * What in the books decides it: the book section and its page (`page 160`, or `p. 160` as
   * tooling/lesson-map/removed.json writes it for single questions). Staff read it in the panel.
   */
  reason: z
    .string()
    .trim()
    .min(1)
    .max(WITHDRAWN_REASON_MAX)
    .regex(/\bp(?:p?\.|ages?)\s*\d/i, {
      message:
        'Name the book section and the page that decide it, such as "Learner 8, 7.6, page 160"',
    }),
  /** The day it was decided, YYYY-MM-DD. */
  date: z.iso.date(),
});

export type Withdrawn = z.output<typeof withdrawnSchema>;
