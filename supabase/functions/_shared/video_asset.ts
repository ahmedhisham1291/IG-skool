// What a Mux asset's state does to lesson_videos, written once for the two who learn of it:
// mux-webhook (Mux's `video.asset.*` events) and the repair of storage-cleanup, which asks Mux
// about an asset whose event never arrived (adr 0011, addendum of 21 December). Every update is
// conditional on the row still holding the upload it was read with; when the row changed
// meanwhile the call throws ChangedMeanwhile and its caller tries again later. Repeats give the
// same result.
import type { Logger } from './handler.ts';
import { safeFailure } from './log_safe.ts';
import type { AssetData } from './mux_asset.ts';
import {
  EMPTY_VIDEO,
  lessonFromPassthrough,
  type VideoDeps,
  type VideoMatch,
  type VideoPatch,
  type VideoRecord,
} from './video_ports.ts';

export interface AssetDeps {
  video: Pick<VideoDeps, 'videos' | 'mux'>;
  log: Logger;
  /** Prefix of the log events, the calling function's name. */
  name: string;
}

export interface EventResult {
  handled: boolean;
  action: string;
}

const MAX_MESSAGE = 500;

export function message(parts: (string | undefined)[] | undefined, fallback: string): string {
  const text = (parts ?? []).filter(Boolean).join('; ').trim();
  return (text || fallback).slice(0, MAX_MESSAGE);
}

export class ChangedMeanwhile extends Error {
  constructor() {
    super('lesson_videos changed meanwhile; the caller tries again');
  }
}

export async function update(
  deps: Pick<AssetDeps, 'video'>,
  row: VideoRecord,
  match: VideoMatch,
  patch: VideoPatch,
): Promise<void> {
  if (!(await deps.video.videos.updateVideo(row.lesson_id, match, patch)))
    throw new ChangedMeanwhile();
}

async function bestEffortDelete(deps: AssetDeps, assetId: string): Promise<void> {
  try {
    await deps.video.mux?.deleteAsset(assetId);
  } catch (error) {
    deps.log.error(`${deps.name}.delete_failed`, { ...safeFailure(error) });
  }
}

export type Slot = 'current' | 'next' | null;

export function slotOf(
  row: VideoRecord,
  uploadId: string | undefined,
  assetId: string | null,
): Slot {
  if (uploadId ? row.mux_upload_id === uploadId : assetId && row.mux_asset_id === assetId)
    return 'current';
  if (uploadId ? row.next_upload_id === uploadId : assetId && row.next_asset_id === assetId)
    return 'next';
  return null;
}

async function findAssetRow(deps: AssetDeps, data: AssetData): Promise<VideoRecord | null> {
  const { videos } = deps.video;
  return (
    (data.upload_id ? await videos.findByUpload(data.upload_id) : null) ??
    (await videos.findByAsset(data.id))
  );
}

async function failAsset(
  deps: AssetDeps,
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

/** The asset is ready: a first video becomes playable, a replacement is swapped in. */
export async function assetReady(deps: AssetDeps, data: AssetData): Promise<EventResult> {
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

/** Mux could not process the asset. */
export async function assetErrored(deps: AssetDeps, data: AssetData): Promise<EventResult> {
  const row = await findAssetRow(deps, data);
  const slot = row ? slotOf(row, data.upload_id, data.id) : null;
  if (!row || !slot) return { handled: false, action: 'unknown_asset' };
  return failAsset(deps, row, slot, data, 'Mux could not process the video.');
}

/** Someone removed the asset in Mux. */
export async function assetDeleted(deps: AssetDeps, data: AssetData): Promise<EventResult> {
  const row = await findAssetRow(deps, data);
  const slot = row ? slotOf(row, data.upload_id, data.id) : null;
  if (!row || !slot) return { handled: false, action: 'unknown_asset' };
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
