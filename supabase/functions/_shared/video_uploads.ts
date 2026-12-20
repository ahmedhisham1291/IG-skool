// A lesson's video upload and its captions (W07), shared by mux-upload-url (the editor in the
// panel) and content-publish (the publishing workflow, W48), so the rule lives once.
// - startUpload: a Mux direct upload URL (signed playback only). A lesson without a ready video
//   gets a fresh row; a ready video keeps playing and the upload becomes its replacement
//   (`next_*`), which mux-webhook swaps in when Mux has processed it, removing the old asset.
// - addCaptions: a `.vtt` file from the private captions bucket becomes a text track of the ready
//   asset. Mux fetches it through a signed URL that lasts CAPTIONS_URL_TTL_S. Same name replaces.
// Superseded uploads and assets are removed from Mux on a best-effort basis.
import {
  AppError,
  type TextTrack,
  textTrackStatusSchema,
  UPLOAD_URL_TTL_S,
} from '@ig-skool/shared';
import type { Logger } from './handler.ts';
import { safeFailure } from './log_safe.ts';
import type { MuxClient } from './mux.ts';
import type { Store } from './ports.ts';
import { EMPTY_VIDEO, lessonPassthrough, type VideoDeps, type VideoRecord } from './video_ports.ts';
import { changeTracks } from './video_tracks.ts';

/** Lifetime of the signed URL Mux downloads a caption file from (security rules: 10 minutes). */
export const CAPTIONS_URL_TTL_S = 600;

/** Who acts and where the audit goes. `actorId` is null for the publishing workflow. */
export interface UploadCtx {
  store: Pick<Store, 'audit'>;
  log: Logger;
  now: () => Date;
  actorId: string | null;
  /** Prefix of the log events, the calling function's name. */
  name: string;
}

export interface StartedUpload {
  upload_id: string;
  upload_url: string;
  replacing: boolean;
  expires_at: string;
}

export interface CaptionsInput {
  lesson_id: string;
  storage_path: string;
  language_code: string;
  name: string;
  closed_captions: boolean;
}

export const CHANGED = 'The video changed meanwhile. Try again.';

export function needMux(video: VideoDeps): MuxClient {
  if (!video.mux) throw new AppError('not_configured', 'Video is not set up.');
  return video.mux;
}

function audit(ctx: UploadCtx, action: string, lessonId: string, data: Record<string, unknown>) {
  return ctx.store.audit({
    actor_id: ctx.actorId,
    action,
    entity: 'lesson',
    entity_id: lessonId,
    data,
  });
}

/** Removes what no row points at any more. Failures are logged, never thrown. */
async function cleanUp(
  ctx: UploadCtx,
  mux: MuxClient,
  stale: { upload: string | null; asset: string | null }[],
): Promise<void> {
  for (const { upload, asset } of stale) {
    try {
      if (asset) await mux.deleteAsset(asset);
      else if (upload) await mux.cancelUpload(upload);
    } catch (error) {
      ctx.log.error(`${ctx.name}.cleanup_failed`, { ...safeFailure(error) });
    }
  }
}

export async function startUpload(
  ctx: UploadCtx,
  video: VideoDeps,
  lessonId: string,
): Promise<StartedUpload> {
  const mux = needMux(video);
  const { videos } = video;
  if (!(await videos.lessonExists(lessonId))) throw new AppError('not_found', 'No such lesson.');
  const current = await videos.getVideo(lessonId);
  const upload = await mux.createUpload({
    passthrough: lessonPassthrough(lessonId),
    corsOrigin: video.uploadCorsOrigin,
    timeoutS: UPLOAD_URL_TTL_S,
  });

  const upload_started_at = ctx.now().toISOString();
  let ok: boolean;
  let replacing = false;
  let stale: { upload: string | null; asset: string | null }[] = [];
  if (!current) {
    ok = await videos.insertVideo({
      lesson_id: lessonId,
      ...EMPTY_VIDEO,
      mux_upload_id: upload.id,
      upload_started_at,
    });
  } else if (current.status === 'ready' && current.mux_playback_id) {
    replacing = true;
    stale = [{ upload: current.next_upload_id, asset: current.next_asset_id }];
    ok = await videos.updateVideo(
      lessonId,
      { mux_upload_id: current.mux_upload_id, next_upload_id: current.next_upload_id },
      {
        next_upload_id: upload.id,
        next_asset_id: null,
        next_status: 'uploading',
        next_error_message: null,
        upload_started_at,
      },
    );
  } else {
    stale = [
      { upload: current.mux_upload_id, asset: current.mux_asset_id },
      { upload: current.next_upload_id, asset: current.next_asset_id },
    ];
    ok = await videos.updateVideo(
      lessonId,
      { mux_upload_id: current.mux_upload_id },
      { ...EMPTY_VIDEO, mux_upload_id: upload.id, upload_started_at },
    );
  }
  if (!ok) {
    await cleanUp(ctx, mux, [{ upload: upload.id, asset: null }]);
    throw new AppError('conflict', CHANGED);
  }
  await cleanUp(ctx, mux, stale);
  await audit(ctx, 'video.upload_created', lessonId, { upload_id: upload.id, replacing });
  return {
    upload_id: upload.id,
    upload_url: upload.url,
    replacing,
    expires_at: new Date(ctx.now().getTime() + UPLOAD_URL_TTL_S * 1000).toISOString(),
  };
}

async function readyVideo(
  video: VideoDeps,
  lessonId: string,
): Promise<VideoRecord & { mux_asset_id: string }> {
  const row = await video.videos.getVideo(lessonId);
  if (!row || row.status !== 'ready' || !row.mux_asset_id)
    throw new AppError('conflict', 'Captions need a ready video.');
  return row as VideoRecord & { mux_asset_id: string };
}

export async function addCaptions(
  ctx: UploadCtx,
  video: VideoDeps,
  body: CaptionsInput,
): Promise<TextTrack> {
  const mux = needMux(video);
  if (!body.storage_path.startsWith(`${body.lesson_id}/`))
    throw new AppError('bad_request', 'The caption file belongs to another lesson.');
  const row = await readyVideo(video, body.lesson_id);
  const url = await video.captions.signedUrl(body.storage_path, CAPTIONS_URL_TTL_S);
  if (!url) throw new AppError('not_found', 'No such caption file.');

  // Mux wants a text track's name unique on the asset, so the old track goes first.
  const sameName = row.text_tracks.find((t) => t.name.toLowerCase() === body.name.toLowerCase());
  if (sameName) await mux.deleteTrack(row.mux_asset_id, sameName.id);
  let created: { id: string; status: string };
  try {
    created = await mux.createTextTrack(row.mux_asset_id, {
      url,
      languageCode: body.language_code,
      name: body.name,
      closedCaptions: body.closed_captions,
      passthrough: lessonPassthrough(body.lesson_id),
    });
  } catch (error) {
    // The old track is gone from Mux: the stored list must not offer it any more.
    if (sameName)
      await changeTracks(video.videos, row, (tracks) => tracks.filter((t) => t.id !== sameName.id));
    throw error;
  }
  const status = textTrackStatusSchema.safeParse(created.status);
  const track: TextTrack = {
    id: created.id,
    language_code: body.language_code,
    name: body.name,
    closed_captions: body.closed_captions,
    status: status.success ? status.data : 'preparing',
    storage_path: body.storage_path,
    added_at: ctx.now().toISOString(),
    tries: 1,
  };
  const stored = await changeTracks(video.videos, row, (tracks) => [
    ...tracks.filter((t) => t.id !== sameName?.id && t.id !== track.id),
    track,
  ]);
  if (!stored) {
    await mux.deleteTrack(row.mux_asset_id, track.id);
    throw new AppError('conflict', CHANGED);
  }
  await audit(ctx, 'video.captions_added', body.lesson_id, {
    track_id: track.id,
    language_code: track.language_code,
    replaced: sameName?.id ?? null,
  });
  return track;
}
