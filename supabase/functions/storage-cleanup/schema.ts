// The request and answer of storage-cleanup (called by pg_cron only).
import { z } from 'zod';

export const input = z
  .object({
    /** Batches of up to 100 files in one run. */
    max_batches: z.number().int().min(1).max(20).optional(),
  })
  .strict();

export const output = z.object({
  removed: z.number().int().min(0),
  /** Removals Storage refused in this run: the files stay queued and are listed last. */
  failed: z.number().int().min(0),
  more: z.boolean(),
  /** Video uploads nobody finished, settled with Mux in this run (E-13). */
  uploads: z.object({
    adopted: z.number().int().min(0),
    cleared: z.number().int().min(0),
    /** Uploads whose asset Mux had finished without its event arriving, settled as the event. */
    finished: z.number().int().min(0),
  }),
});
