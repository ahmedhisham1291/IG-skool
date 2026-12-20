// What each Mux event does to lesson_videos. Every update is conditional on the row still holding
// the upload it was read with, so events that cross each other cannot overwrite a newer state;
// when the row changed meanwhile the event fails and Mux sends it again. Repeated events give the
// same result.
import { textTrackStatusSchema, type TextTrack } from '@ig-skool/shared';
import type { Logger } from '../_shared/handler.ts';
import {
  EMPTY_VIDEO,
  lessonFromPassthrough,
  type VideoDeps,
  type VideoMatch,
  type VideoPatch,
  type VideoRecord,
} from '../_shared/video_ports.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { TRACK_ERRORS } from '../_shared/video_reconcile.ts';
import { changeTracks } from '../_shared/video_tracks.ts';
import { type AssetData, assetData, trackData, type TrackData, uploadData } from './schema.ts';

export interface WebhookDeps {
  video: VideoDeps;
  now: () => Date;
  log: Logger;
}

export interface EventResult {
  handled: boolean;
  action: string;
}

const MAX_MESSAGE = 500;

function message(parts: (string | undefined)[] | undefined, fallback: string): string {
  const text = (parts ?? []).filter(Boolean).join('; ').trim();
  return (text || fallback).slice(0, MAX_MESSAGE);
}

class ChangedMeanwhile extends Error {
  constructor() {
    super('lesson_videos changed meanwhile; Mux will retry');
  }
}

async function update(
  deps: WebhookDeps,
  row: VideoRecord,
  match: VideoMatch,
  patch: VideoPatch,
): Promise<void> {
  if (!(await deps.video.videos.updateVideo(row.lesson_id, match, patch)))
    throw new ChangedMeanwhile();
}

async function bestEffortDelete(deps: WebhookDeps, assetId: string): Promise<void> {
  try {
    await deps.video.mux?.deleteAsset(assetId);
  } catch (error) {
    deps.log.error('mux-webhook.delete_failed', { ...safeFailure(error) });
  }
}

type Slot = 'current' | 'next' | null;

function slotOf(row: VideoRecord, uploadId: string | undefined, assetId: string | null): Slot {
  if (uploadId ? row.mux_upload_id === uploadId : assetId && row.mux_asset_id === assetId)
    return 'current';
  if (uploadId ? row.next_upload_id === uploadId : assetId && row.next_asset_id === assetId)
    return 'next';
  return null;
}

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

async function findAssetRow(deps: WebhookDeps, data: AssetData): Promise<VideoRecord | null> {
  const { videos } = deps.video;
  return (
    (data.upload_id ? await videos.findByUpload(data.upload_id) : null) ??
    (await videos.findByAsset(data.id))
  );
}

async function assetReady(deps: WebhookDeps, data: AssetData): Promise<EventResult> {
  const row = await findAssetRow(deps, data);
  const slot = row ? slotOf(row, data.upload_id, data.id) : null;
  if (!row || !slot) {
    // An asset of an upload this app replaced before Mux finished it: nothing points at it.
    const lessonId = lessonFromPassthrough(data.passthrough);
    if (lessonId && (await deps.video.videos.getVideo(lessonId))) {
      await bestEffortDelete(deps, data.id);
      return { handled: true, action: 'orphan_deleted' };
    }
    return { handled: false, action: 'unknown_asset' };
  }
  const playbackId = data.playback_ids?.find((p) => p.policy === 'signed')?.id;
  if (!playbackId) return failAsset(deps, row, slot, data, 'The video has no signed playback id.');
  const ready: VideoPatch = {
    mux_asset_id: data.id,
    mux_playback_id: playbackId,
    duration_s: data.duration === undefined ? null : Math.round(data.duration * 1000) / 1000,
    status: 'ready',
    error_message: null,
  };
  if (slot === 'current') {
    await update(deps, row, { mux_upload_id: row.mux_upload_id }, ready);
    return { handled: true, action: 'ready' };
  }
  // The replacement is ready: swap it in, then remove the old asset. Its captions went with it.
  await update(
    deps,
    row,
    { next_upload_id: row.next_upload_id },
    {
      ...ready,
      mux_upload_id: row.next_upload_id,
      next_upload_id: null,
      next_asset_id: null,
      next_status: null,
      next_error_message: null,
      text_tracks: [],
    },
  );
  if (row.mux_asset_id && row.mux_asset_id !== data.id)
    await bestEffortDelete(deps, row.mux_asset_id);
  return { handled: true, action: 'replaced' };
}

async function failAsset(
  deps: WebhookDeps,
  row: VideoRecord,
  slot: 'current' | 'next',
  data: AssetData,
  fallback: string,
): Promise<EventResult> {
  const text = message(data.errors?.messages, fallback);
  if (slot === 'current') {
    await update(
      deps,
      row,
      { mux_upload_id: row.mux_upload_id },
      { mux_asset_id: data.id, status: 'errored', error_message: text, mux_playback_id: null },
    );
  } else {
    await update(
      deps,
      row,
      { next_upload_id: row.next_upload_id },
      { next_asset_id: data.id, next_status: 'errored', next_error_message: text },
    );
  }
  return { handled: true, action: 'errored' };
}

async function assetEvent(deps: WebhookDeps, type: string, raw: unknown): Promise<EventResult> {
  const data = assetData.parse(raw);
  if (type === 'video.asset.ready') return assetReady(deps, data);
  const row = await findAssetRow(deps, data);
  const slot = row ? slotOf(row, data.upload_id, data.id) : null;
  if (!row || !slot) return { handled: false, action: 'unknown_asset' };
  if (type === 'video.asset.errored')
    return failAsset(deps, row, slot, data, 'Mux could not process the video.');
  // video.asset.deleted: someone removed it in Mux.
  if (slot === 'current') {
    await update(
      deps,
      row,
      { mux_upload_id: row.mux_upload_id },
      {
        ...EMPTY_VIDEO,
        mux_upload_id: row.mux_upload_id,
        status: 'errored',
        error_message: 'The video was deleted in Mux. Upload it again.',
        next_upload_id: row.next_upload_id,
        next_asset_id: row.next_asset_id,
        next_status: row.next_status,
        next_error_message: row.next_error_message,
        upload_started_at: row.upload_started_at,
      },
    );
  } else {
    await update(
      deps,
      row,
      { next_upload_id: row.next_upload_id },
      { next_upload_id: null, next_asset_id: null, next_status: null, next_error_message: null },
    );
  }
  return { handled: true, action: 'deleted' };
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
