// mux-upload-url: the editor's actions on a lesson's video, for editors and admins.
// - video and captions: see _shared/video_uploads.ts (shared with content-publish, W48).
// - remove_captions: deletes a text track.
import type { z } from 'zod';
import { AppError } from '@ig-skool/shared';
import { audit } from '../_shared/audit.ts';
import { changeTracks } from '../_shared/video_tracks.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type { VideoDeps } from '../_shared/video_ports.ts';
import {
  addCaptions as addTrack,
  CAPTIONS_URL_TTL_S,
  CHANGED,
  needMux,
  startUpload as start,
  type UploadCtx,
} from '../_shared/video_uploads.ts';
import { input, type output } from './schema.ts';

export { CAPTIONS_URL_TTL_S };

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;

function uploadCtx(ctx: Ctx): UploadCtx {
  return {
    store: ctx.store,
    log: ctx.log,
    now: ctx.now,
    actorId: ctx.caller.id,
    name: 'mux-upload-url',
  };
}

async function startUpload(ctx: Ctx, video: VideoDeps, lessonId: string): Promise<Output> {
  const started = await start(uploadCtx(ctx), video, lessonId);
  return { kind: 'video', lesson_id: lessonId, ...started };
}

async function addCaptions(
  ctx: Ctx,
  video: VideoDeps,
  body: Extract<Input, { kind: 'captions' }>,
): Promise<Output> {
  const track = await addTrack(uploadCtx(ctx), video, {
    lesson_id: body.lesson_id,
    storage_path: body.storage_path,
    language_code: body.language_code,
    name: body.name,
    closed_captions: body.closed_captions,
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
  const stored = await changeTracks(video.videos, row, (tracks) =>
    tracks.filter((t) => t.id !== track.id),
  );
  if (!stored) throw new AppError('conflict', CHANGED);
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
