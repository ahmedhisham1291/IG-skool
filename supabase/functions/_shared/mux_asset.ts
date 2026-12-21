// A Mux asset as this app reads it: the `data` of a `video.asset.*` event and the answer of
// `GET /assets/{id}` are the same object. Mux sends more fields, so the object is not strict; the
// ids are checked so nothing odd reaches a query.
import { z } from 'zod';

export const muxId = z.string().regex(/^[A-Za-z0-9]{1,128}$/);

export const assetData = z.object({
  id: muxId,
  upload_id: muxId.optional(),
  passthrough: z.string().max(255).optional(),
  duration: z.number().nonnegative().optional(),
  playback_ids: z.array(z.object({ id: muxId, policy: z.string() })).optional(),
  errors: z.object({ messages: z.array(z.string()).optional() }).optional(),
});

export type AssetData = z.infer<typeof assetData>;

/** An asset as Mux holds it now: `preparing`, `ready` or `errored`. */
export const assetState = assetData.extend({ status: z.string().min(1).max(50) });

export type AssetState = z.infer<typeof assetState>;
