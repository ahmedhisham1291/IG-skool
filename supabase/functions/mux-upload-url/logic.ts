// mux-upload-url: the editor's actions on a lesson's video, for editors and admins.
// - video: a Mux direct upload URL (signed playback only). A lesson without a ready video gets a
//   fresh row; a ready video keeps playing and the upload becomes its replacement (`next_*`),
//   which mux-webhook swaps in when Mux has processed it.
// - captions: a `.vtt` file from the private captions bucket becomes a text track of the ready
//   asset. Mux fetches it through a signed URL that lasts CAPTIONS_URL_TTL_S. Same name replaces.
// - remove_captions: deletes a text track.
// Superseded uploads and assets are removed from Mux on a best-effort basis.
import type { z } from 'zod';
import {
  AppError,
  type TextTrack,
  textTrackStatusSchema,
  UPLOAD_URL_TTL_S,
} from '@ig-skool/shared';
import { audit } from '../_shared/audit.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { MuxClient } from '../_shared/mux.ts';
import {
  EMPTY_VIDEO,
  lessonPassthrough,
  type VideoDeps,
  type VideoRecord,
} from '../_shared/video_ports.ts';
import { input, type output } from './schema.ts';

/** Lifetime of the signed URL Mux downloads a caption file from (security rules: 10 minutes). */
export const CAPTIONS_URL_TTL_S = 600;

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

function needMux(video: VideoDeps): MuxClient {
  if (!video.mux) throw new AppError('not_configured', 'Video is not set up.');
  return video.mux;
}

const CHANGED = 'The video changed meanwhile. Try again.';

/** Removes what no row points at any more. Failures are logged, never thrown. */
async function cleanUp(
  ctx: Ctx,
  mux: MuxClient,
  stale: { upload: string | null; asset: string | null }[],
): Promise<void> {
  for (const { upload, asset } of stale) {
    try {
      if (asset) await mux.deleteAsset(asset);
      else if (upload) await mux.cancelUpload(upload);
    } catch (error) {
      ctx.log.error('mux-upload-url.cleanup_failed', {
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

async function startUpload(ctx: Ctx, video: VideoDeps, lessonId: string): Promise<Output> {
  const mux = needMux(video);
  const { videos } = video;
  if (!(await videos.lessonExists(lessonId))) throw new AppError('not_found', 'No such lesson.');
  const current = await videos.getVideo(lessonId);
  const upload = await mux.createUpload({
    passthrough: lessonPassthrough(lessonId),
    corsOrigin: video.uploadCorsOrigin,
    timeoutS: UPLOAD_URL_TTL_S,
  });

  let ok: boolean;
  let replacing = false;
  let stale: { upload: string | null; asset: string | null }[] = [];
  if (!current) {
    ok = await videos.insertVideo({
      lesson_id: lessonId,
      ...EMPTY_VIDEO,
      mux_upload_id: upload.id,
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
      { ...EMPTY_VIDEO, mux_upload_id: upload.id },
    );
  }
  if (!ok) {
    await cleanUp(ctx, mux, [{ upload: upload.id, asset: null }]);
    throw new AppError('conflict', CHANGED);
  }
  await cleanUp(ctx, mux, stale);
  await audit(ctx.store, ctx.caller, 'video.upload_created', 'lesson', lessonId, {
    upload_id: upload.id,
    replacing,
  });
  return {
    kind: 'video',
    lesson_id: lessonId,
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

async function addCaptions(
  ctx: Ctx,
  video: VideoDeps,
  body: Extract<Input, { kind: 'captions' }>,
): Promise<Output> {
  const mux = needMux(video);
  if (!body.storage_path.startsWith(`${body.lesson_id}/`))
    throw new AppError('bad_request', 'The caption file belongs to another lesson.');
  const row = await readyVideo(video, body.lesson_id);
  const url = await video.captions.signedUrl(body.storage_path, CAPTIONS_URL_TTL_S);
  if (!url) throw new AppError('not_found', 'No such caption file.');

  const sameName = row.text_tracks.find((t) => t.name.toLowerCase() === body.name.toLowerCase());
  if (sameName) await mux.deleteTrack(row.mux_asset_id, sameName.id);
  const created = await mux.createTextTrack(row.mux_asset_id, {
    url,
    languageCode: body.language_code,
    name: body.name,
    closedCaptions: body.closed_captions,
    passthrough: lessonPassthrough(body.lesson_id),
  });
  const status = textTrackStatusSchema.safeParse(created.status);
  const track: TextTrack = {
    id: created.id,
    language_code: body.language_code,
    name: body.name,
    closed_captions: body.closed_captions,
    status: status.success ? status.data : 'preparing',
    storage_path: body.storage_path,
  };
  const tracks = [...row.text_tracks.filter((t) => t.id !== sameName?.id), track];
  const ok = await video.videos.updateVideo(
    body.lesson_id,
    { mux_upload_id: row.mux_upload_id },
    { text_tracks: tracks },
  );
  if (!ok) {
    await mux.deleteTrack(row.mux_asset_id, track.id);
    throw new AppError('conflict', CHANGED);
  }
  await audit(ctx.store, ctx.caller, 'video.captions_added', 'lesson', body.lesson_id, {
    track_id: track.id,
    language_code: track.language_code,
    replaced: sameName?.id ?? null,
  });
  return { kind: 'captions', lesson_id: body.lesson_id, track };
}

async function removeCaptions(
  ctx: Ctx,
  video: VideoDeps,
  body: Extract<Input, { kind: 'remove_captions' }>,
): Promise<Output> {
  const mux = needMux(video);
  const row = await video.videos.getVideo(body.lesson_id);
  const track = row?.text_tracks.find((t) => t.id === body.track_id);
  if (!row || !track) throw new AppError('not_found', 'No such caption track.');
  if (row.mux_asset_id) await mux.deleteTrack(row.mux_asset_id, track.id);
  const ok = await video.videos.updateVideo(
    body.lesson_id,
    { mux_upload_id: row.mux_upload_id },
    { text_tracks: row.text_tracks.filter((t) => t.id !== track.id) },
  );
  if (!ok) throw new AppError('conflict', CHANGED);
  await audit(ctx.store, ctx.caller, 'video.captions_removed', 'lesson', body.lesson_id, {
    track_id: track.id,
  });
  return { kind: 'remove_captions', lesson_id: body.lesson_id, track_id: track.id };
}

export function makeSpec(getVideo: () => VideoDeps): FunctionSpec<typeof input, Output> {
  return {
    name: 'mux-upload-url',
    guard: { roles: ['editor', 'admin'] },
    input,
    rateLimit: [
      { max: 20, windowS: 60 },
      { max: 200, windowS: 3600 },
    ],
    run(ctx, body) {
      const video = getVideo();
      switch (body.kind) {
        case 'video':
          return startUpload(ctx, video, body.lesson_id);
        case 'captions':
          return addCaptions(ctx, video, body);
        case 'remove_captions':
          return removeCaptions(ctx, video, body);
      }
    },
  };
}
