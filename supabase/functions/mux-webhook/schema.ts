// The parts of Mux webhook events that mux-webhook reads. Mux sends more fields, so these objects
// are not strict; the ids are checked so nothing odd reaches a query.
import { z } from 'zod';
import { muxId } from '../_shared/mux_asset.ts';

/** Largest webhook body accepted, in bytes. Asset events with many tracks stay well below. */
export const MAX_WEBHOOK_BYTES = 256 * 1024;

export const envelope = z.object({
  type: z.string().min(1).max(100),
  data: z.record(z.string(), z.unknown()),
});

export const uploadData = z.object({
  id: muxId,
  asset_id: muxId.optional(),
  error: z.object({ message: z.string().optional() }).optional(),
});

export const trackData = z.object({
  id: muxId,
  status: z.string().optional(),
});

export type TrackData = z.infer<typeof trackData>;
