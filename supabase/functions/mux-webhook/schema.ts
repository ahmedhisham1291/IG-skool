// The parts of Mux webhook events that mux-webhook reads. Mux sends more fields, so these objects
// are not strict; the ids are checked so nothing odd reaches a query.
import { z } from 'zod';

/** Largest webhook body accepted, in bytes. Asset events with many tracks stay well below. */
export const MAX_WEBHOOK_BYTES = 256 * 1024;

const muxId = z.string().regex(/^[A-Za-z0-9]{1,128}$/);

export const envelope = z.object({
  type: z.string().min(1).max(100),
  data: z.record(z.string(), z.unknown()),
});

export const uploadData = z.object({
  id: muxId,
  asset_id: muxId.optional(),
  error: z.object({ message: z.string().optional() }).optional(),
});

export const assetData = z.object({
  id: muxId,
  upload_id: muxId.optional(),
  passthrough: z.string().max(255).optional(),
  duration: z.number().nonnegative().optional(),
  playback_ids: z
    .array(z.object({ id: z.string().regex(/^[A-Za-z0-9]{1,128}$/), policy: z.string() }))
    .optional(),
  errors: z.object({ messages: z.array(z.string()).optional() }).optional(),
});

export const trackData = z.object({
  id: muxId,
  status: z.string().optional(),
});

export type UploadData = z.infer<typeof uploadData>;
export type AssetData = z.infer<typeof assetData>;
export type TrackData = z.infer<typeof trackData>;
