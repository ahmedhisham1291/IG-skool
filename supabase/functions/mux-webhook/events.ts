// What each Mux event does to lesson_videos. Every update is conditional on the row still holding
// the upload it was read with, so events that cross each other cannot overwrite a newer state;
// when the row changed meanwhile the event fails and Mux sends it again. Repeated events give the
// same result.
import { textTrackStatusSchema, type TextTrack } from '@ig-skool/shared';
import type { Logger } from '../_shared/handler.ts';
import { assetData } from '../_shared/mux_asset.ts';
import {
  type AssetDeps,
  assetDeleted,
  assetErrored,
  assetReady,
  ChangedMeanwhile,
  type EventResult,
  message,
  slotOf,
  update,
} from '../_shared/video_asset.ts';
import type { VideoDeps } from '../_shared/video_ports.ts';
import { TRACK_ERRORS } from '../_shared/video_reconcile.ts';
import { changeTracks } from '../_shared/video_tracks.ts';
import { trackData, type TrackData, uploadData } from './schema.ts';

export type { EventResult };

export interface WebhookDeps {
  video: VideoDeps;
  now: () => Date;
  log: Logger;
}

const asAsset = (deps: WebhookDeps): AssetDeps => ({
  video: deps.video,
  log: deps.log,
  name: 'mux-webhook',
});

async function uploadEvent(deps: WebhookDeps, type: string, raw: unknown): Promise<EventResult> {
  const data = uploadData.parse(raw);
  const row = await deps.video.videos.findByUpload(data.id);
  const slot = row ? slotOf(row, data.id, null) : null;
  if (!row || !slot) return { handled: false, action: 'unknown_upload' };
  if (type === 'video.upload.asset_created') {
    if (!data.asset_id) return { handled: false, action: 'no_asset' };
    if (slot === 'current')
      await update(deps, row, { mux_upload_id: data.id }, { mux_asset_id: data.asset_id });
    else await update(deps, row, { next_upload_id: data.id }, { next_asset_id: data.asset_id });
    return { handled: true, action: 'asset_created' };
  }
  const text = message([data.error?.message], `The upload was ${type.split('.').pop()}.`);
  if (slot === 'current') {
    if (row.status === 'ready') return { handled: false, action: 'already_ready' };
    await update(deps, row, { mux_upload_id: data.id }, { status: 'errored', error_message: text });
  } else {
    await update(
      deps,
      row,
      { next_upload_id: data.id },
      { next_status: 'errored', next_error_message: text },
    );
  }
  return { handled: true, action: 'upload_failed' };
}

/** The asset transitions are shared with the repair of storage-cleanup (_shared/video_asset.ts). */
function assetEvent(deps: WebhookDeps, type: string, raw: unknown): Promise<EventResult> {
  const data = assetData.parse(raw);
  if (type === 'video.asset.ready') return assetReady(asAsset(deps), data);
  if (type === 'video.asset.errored') return assetErrored(asAsset(deps), data);
  return assetDeleted(asAsset(deps), data);
}

function trackStatus(type: string, data: TrackData): TextTrack['status'] {
  const fromType = type.split('.').pop();
  const parsed = textTrackStatusSchema.safeParse(fromType === 'created' ? data.status : fromType);
  return parsed.success ? parsed.data : 'preparing';
}

/** A track's new status; an errored track says why (W49), a settled one drops an old reason. */
function withStatus(track: TextTrack, status: TextTrack['status']): TextTrack {
  const { error_message: _old, ...rest } = track;
  return status === 'errored'
    ? { ...rest, status, error_message: TRACK_ERRORS.rejected }
    : { ...rest, status };
}

/**
 * A status only moves forward: Mux does not promise the order of its events, so a late or
 * retried `created` never sets a ready, errored or skipped track back to preparing.
 */
function moveTo(track: TextTrack, status: TextTrack['status']): TextTrack {
  return status === 'preparing' && track.status !== 'preparing' ? track : withStatus(track, status);
}

async function trackEvent(deps: WebhookDeps, type: string, raw: unknown): Promise<EventResult> {
  const data = trackData.parse(raw);
  const row = await deps.video.videos.findByTrack(data.id);
  if (!row) return { handled: false, action: 'unknown_track' };
  const status = trackStatus(type, data);
  const stored = await changeTracks(deps.video.videos, row, (tracks) =>
    status === 'deleted'
      ? tracks.filter((t) => t.id !== data.id)
      : tracks.map((t) => (t.id === data.id ? moveTo(t, status) : t)),
  );
  if (!stored) throw new ChangedMeanwhile();
  return { handled: true, action: `track_${status}` };
}

const UPLOAD_EVENTS = new Set([
  'video.upload.asset_created',
  'video.upload.errored',
  'video.upload.cancelled',
]);
const ASSET_EVENTS = new Set(['video.asset.ready', 'video.asset.errored', 'video.asset.deleted']);
const TRACK_EVENTS = new Set([
  'video.asset.track.created',
  'video.asset.track.ready',
  'video.asset.track.errored',
  'video.asset.track.deleted',
]);

/** Applies one verified event. Unknown event types are acknowledged and ignored. */
export function handleEvent(deps: WebhookDeps, type: string, data: unknown): Promise<EventResult> {
  if (UPLOAD_EVENTS.has(type)) return uploadEvent(deps, type, data);
  if (ASSET_EVENTS.has(type)) return assetEvent(deps, type, data);
  if (TRACK_EVENTS.has(type)) return trackEvent(deps, type, data);
  return Promise.resolve({ handled: false, action: 'ignored' });
}
