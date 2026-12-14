// Settles a ready video's caption tracks with Mux (W49). mux-webhook records a track's state when
// Mux reports it; this is the second path, for when a report never arrived or never came: each
// track still preparing (or errored, while tries remain) is asked of Mux and
// - recorded as Mux has it (ready, errored, deleted, skipped);
// - given to Mux again when Mux does not have it, or still prepares it after TRACK_TIMEOUT_MS;
// - recorded as errored with a reason once TRACK_MAX_TRIES are used up, so no track stays
//   `preparing` for ever.
// `removeLanguage` takes out the tracks of one language first (a pipeline video draws its
// captions in the frame, adr 0052).
import { AppError, type TextTrack, textTrackStatusSchema } from '@ig-skool/shared';
import type { MuxClient } from './mux.ts';
import { lessonPassthrough, type VideoDeps, type VideoRecord } from './video_ports.ts';
import { changeTracks } from './video_tracks.ts';
import { CAPTIONS_URL_TTL_S, CHANGED, needMux, type UploadCtx } from './video_uploads.ts';

/** How long Mux may prepare a caption track before it is given again. */
export const TRACK_TIMEOUT_MS = 30 * 60_000;
/** How often a track is given to Mux before it is recorded as errored. */
export const TRACK_MAX_TRIES = 3;

export const TRACK_ERRORS = {
  rejected: 'Mux could not use the caption file.',
  timedOut: 'Mux did not finish the captions in time.',
  lost: 'Mux does not have the caption track.',
  noFile: 'The caption file is no longer stored. Add the captions again.',
} as const;

export interface SettledTracks {
  /** The tracks taken out by `removeLanguage`. */
  removed: TextTrack[];
  /** The tracks the video keeps, settled. */
  tracks: TextTrack[];
}

type ReadyRow = VideoRecord & { mux_asset_id: string };

function withoutError(track: TextTrack): TextTrack {
  const { error_message: _gone, ...rest } = track;
  return rest;
}

async function giveAgain(
  ctx: UploadCtx,
  video: VideoDeps,
  mux: MuxClient,
  row: ReadyRow,
  track: TextTrack,
  reason: string,
): Promise<TextTrack> {
  const tries = track.tries ?? 1;
  if (tries >= TRACK_MAX_TRIES) return { ...track, status: 'errored', error_message: reason };
  const url = track.storage_path
    ? await video.captions.signedUrl(track.storage_path, CAPTIONS_URL_TTL_S)
    : null;
  if (!url) return { ...track, status: 'errored', error_message: TRACK_ERRORS.noFile };
  const created = await mux.createTextTrack(row.mux_asset_id, {
    url,
    languageCode: track.language_code,
    name: track.name,
    closedCaptions: track.closed_captions,
    passthrough: lessonPassthrough(row.lesson_id),
  });
  const status = textTrackStatusSchema.safeParse(created.status);
  return {
    ...withoutError(track),
    id: created.id,
    status: status.success ? status.data : 'preparing',
    tries: tries + 1,
    added_at: ctx.now().toISOString(),
  };
}

async function settleOne(
  ctx: UploadCtx,
  video: VideoDeps,
  mux: MuxClient,
  row: ReadyRow,
  track: TextTrack,
  held: Map<string, string>,
): Promise<TextTrack> {
  const seen = held.get(track.id);
  if (seen === undefined) return giveAgain(ctx, video, mux, row, track, TRACK_ERRORS.lost);
  const status = textTrackStatusSchema.safeParse(seen);
  if (status.success && status.data === 'errored') {
    await mux.deleteTrack(row.mux_asset_id, track.id);
    return giveAgain(ctx, video, mux, row, track, TRACK_ERRORS.rejected);
  }
  if (status.success && status.data !== 'preparing')
    return { ...withoutError(track), status: status.data };
  const since = track.added_at ? Date.parse(track.added_at) : Number.NaN;
  if (Number.isFinite(since) && ctx.now().getTime() - since < TRACK_TIMEOUT_MS) return track;
  await mux.deleteTrack(row.mux_asset_id, track.id);
  return giveAgain(ctx, video, mux, row, track, TRACK_ERRORS.timedOut);
}

function needsLook(track: TextTrack): boolean {
  return (
    track.status === 'preparing' ||
    (track.status === 'errored' && (track.tries ?? 1) < TRACK_MAX_TRIES)
  );
}

/**
 * Settles the tracks of the lesson's ready video and stores the result. Answers null when the
 * video is not ready (or a replacement is being processed): nothing to settle yet.
 */
export async function settleTracks(
  ctx: UploadCtx,
  video: VideoDeps,
  lessonId: string,
  options: { removeLanguage?: string } = {},
): Promise<SettledTracks | null> {
  const mux = needMux(video);
  const found = await video.videos.getVideo(lessonId);
  if (!found || found.status !== 'ready' || !found.mux_asset_id || found.next_status !== null)
    return null;
  const row = found as ReadyRow;
  const live = row.text_tracks.filter((t) => t.status !== 'deleted');
  const drop = live.filter((t) => t.language_code === options.removeLanguage);
  for (const t of drop) await mux.deleteTrack(row.mux_asset_id, t.id);
  const look = live.filter((t) => !drop.includes(t) && needsLook(t));
  const held = look.length > 0 ? await mux.textTracks(row.mux_asset_id) : new Map();
  const changed = new Map<string, TextTrack>();
  for (const t of look) changed.set(t.id, await settleOne(ctx, video, mux, row, t, held));
  const gone = new Set(drop.map((t) => t.id));
  if (gone.size === 0 && [...changed].every(([id, t]) => look.find((o) => o.id === id) === t))
    return { removed: [], tracks: live };
  const stored = await changeTracks(video.videos, row, (tracks) =>
    tracks.filter((t) => !gone.has(t.id)).map((t) => changed.get(t.id) ?? t),
  );
  if (!stored) {
    for (const [id, t] of changed) if (t.id !== id) await mux.deleteTrack(row.mux_asset_id, t.id);
    throw new AppError('conflict', CHANGED);
  }
  await ctx.store.audit({
    actor_id: ctx.actorId,
    action: 'video.captions_settled',
    entity: 'lesson',
    entity_id: lessonId,
    data: {
      removed: gone.size,
      tracks: stored.text_tracks.map((t) => ({ id: t.id, status: t.status, tries: t.tries ?? 1 })),
    },
  });
  return {
    removed: drop,
    tracks: stored.text_tracks.filter((t) => t.status !== 'deleted'),
  };
}
