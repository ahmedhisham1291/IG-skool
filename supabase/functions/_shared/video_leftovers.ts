// Uploads nobody finished (E-13). Mux sends no event when a direct upload times out, so a row
// whose upload link was never used stayed `uploading`: the panel polled, captions waited. Once
// the link's life and a margin have passed, each such upload is asked of Mux (storage-cleanup,
// called by housekeeping_if_due() while video_upload_waits()):
// - Mux has an asset for it: adopted, as `video.upload.asset_created` would have done; the ready
//   event, which Mux retries for a day, then swaps it in. An upload that arrived is never dropped.
// - still `waiting`: cancelled first (Mux then creates no asset even if the file lands later) and
//   asked again, so a file that landed meanwhile is adopted on the next run instead.
// - `timed_out`, `errored` or `cancelled` without an asset, or an upload Mux does not know (404,
//   as after a change of its environment or tokens, audited as `not_found`): a replacement is cleared (the current
//   video keeps playing and its captions go on); a first upload is recorded as failed, as the
//   webhook records a failed upload.
// Every write is conditional on the row still holding that upload and no asset for it. A run stops
// taking rows once its time budget is used, well inside the 150 s the scheduled call waits; the
// rest wait for the next run.
import { UPLOAD_URL_TTL_S } from '@ig-skool/shared';
import { safeFailure } from './log_safe.ts';
import { type MuxClient, UPLOAD_NOT_FOUND, type UploadState } from './mux.ts';
import type { VideoDeps, VideoMatch, VideoPatch, VideoRecord } from './video_ports.ts';
import type { UploadCtx } from './video_uploads.ts';

/** How long after its start an upload without an asset is asked of Mux: the link's life + 15 min. */
export const VIDEO_UPLOAD_SWEEP_AFTER_S = UPLOAD_URL_TTL_S + 15 * 60;
/** Uploads asked of Mux in one run. */
export const UPLOAD_SWEEP_BATCH = 20;
/** No new row is taken once a run has spent this long (a row takes at most 3 calls of 10 s). */
export const UPLOAD_SWEEP_BUDGET_MS = 45_000;
export const UPLOAD_ABANDONED = 'The upload did not finish. Upload the video again.';

const DEAD = new Set(['timed_out', 'errored', 'cancelled', UPLOAD_NOT_FOUND]);

export interface SettledUploads {
  adopted: number;
  cleared: number;
}

type Outcome = 'adopted' | 'cleared' | 'kept';

interface Waiting {
  uploadId: string;
  replacing: boolean;
}

function waitingUpload(row: VideoRecord): Waiting | null {
  if (row.next_status === 'uploading' && row.next_upload_id && row.next_asset_id === null)
    return { uploadId: row.next_upload_id, replacing: true };
  if (row.status === 'uploading' && row.mux_upload_id && row.mux_asset_id === null)
    return { uploadId: row.mux_upload_id, replacing: false };
  return null;
}

async function askMux(mux: MuxClient, uploadId: string): Promise<UploadState> {
  const state = await mux.uploadState(uploadId);
  if (state.status !== 'waiting' || state.assetId) return state;
  await mux.cancelUpload(uploadId);
  return mux.uploadState(uploadId);
}

function writeFor(w: Waiting, state: UploadState): { match: VideoMatch; patch: VideoPatch } {
  const match: VideoMatch = w.replacing
    ? { next_upload_id: w.uploadId, next_asset_id: null }
    : { mux_upload_id: w.uploadId, mux_asset_id: null };
  if (state.assetId)
    return {
      match,
      patch: w.replacing ? { next_asset_id: state.assetId } : { mux_asset_id: state.assetId },
    };
  const patch: VideoPatch = w.replacing
    ? { next_upload_id: null, next_asset_id: null, next_status: null, next_error_message: null }
    : { status: 'errored', error_message: UPLOAD_ABANDONED };
  return { match, patch };
}

async function settleOne(
  ctx: UploadCtx,
  video: Pick<VideoDeps, 'videos'>,
  mux: MuxClient,
  row: VideoRecord,
): Promise<Outcome> {
  const w = waitingUpload(row);
  if (!w) return 'kept';
  const state = await askMux(mux, w.uploadId);
  if (!state.assetId && !DEAD.has(state.status)) return 'kept';
  const { match, patch } = writeFor(w, state);
  if (!(await video.videos.updateVideo(row.lesson_id, match, patch))) return 'kept';
  const outcome: Outcome = state.assetId ? 'adopted' : 'cleared';
  await ctx.store.audit({
    actor_id: ctx.actorId,
    action: outcome === 'adopted' ? 'video.upload_adopted' : 'video.upload_abandoned',
    entity: 'lesson',
    entity_id: row.lesson_id,
    data: { upload_id: w.uploadId, mux_status: state.status, replacing: w.replacing },
  });
  return outcome;
}

/** Settles the uploads that still wait after their link's life. Failures are logged, not thrown. */
export async function settleWaitingUploads(
  ctx: UploadCtx,
  video: Pick<VideoDeps, 'videos' | 'mux'>,
): Promise<SettledUploads> {
  const settled: SettledUploads = { adopted: 0, cleared: 0 };
  const { mux } = video;
  if (!mux) return settled;
  const start = ctx.now().getTime();
  const before = new Date(start - VIDEO_UPLOAD_SWEEP_AFTER_S * 1000).toISOString();
  for (const row of await video.videos.waitingUploads(before, UPLOAD_SWEEP_BATCH)) {
    if (ctx.now().getTime() - start >= UPLOAD_SWEEP_BUDGET_MS) break;
    try {
      const outcome = await settleOne(ctx, video, mux, row);
      if (outcome !== 'kept') settled[outcome] += 1;
    } catch (error) {
      ctx.log.error(`${ctx.name}.upload_settle_failed`, { ...safeFailure(error) });
    }
  }
  return settled;
}
