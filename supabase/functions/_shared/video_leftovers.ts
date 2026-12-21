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
// An upload that has its asset but is still `uploading` after the same time is one whose
// `video.asset.ready` never reached mux-webhook (no webhook was listening, or Mux gave up after
// its day of retries). Its asset is asked of Mux and the answer applied
// with the webhook's own code (_shared/video_asset.ts): `ready` makes the video playable or swaps
// the replacement in, `errored` records the failure, an asset Mux no longer knows is recorded as
// deleted, and one still `preparing` is left for the next run (adr 0011, addendum of 21 December).
// Every write is conditional on the row still holding that upload. A run stops
// taking rows once its time budget is used, well inside the 150 s the scheduled call waits; the
// rest wait for the next run.
import { UPLOAD_URL_TTL_S } from '@ig-skool/shared';
import { safeFailure } from './log_safe.ts';
import { type MuxClient, UPLOAD_NOT_FOUND, type UploadState } from './mux.ts';
import { assetDeleted, assetErrored, assetReady } from './video_asset.ts';
import type { VideoDeps, VideoMatch, VideoPatch, VideoRecord } from './video_ports.ts';
import type { UploadCtx } from './video_uploads.ts';

/** How long after its start an upload still `uploading` is asked of Mux: the link's life + 15 min. */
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
  /** Uploads whose asset Mux had finished (ready, errored or deleted) without the event arriving. */
  finished: number;
}

type Outcome = keyof SettledUploads | 'kept';

interface Waiting {
  uploadId: string;
  /** Null while no asset is known for the upload. */
  assetId: string | null;
  replacing: boolean;
}

/** The uploads of a row that are still `uploading`: the replacement first, then the first upload. */
function waitingUploads(row: VideoRecord): Waiting[] {
  const waiting: Waiting[] = [];
  if (row.next_status === 'uploading' && row.next_upload_id)
    waiting.push({ uploadId: row.next_upload_id, assetId: row.next_asset_id, replacing: true });
  if (row.status === 'uploading' && row.mux_upload_id)
    waiting.push({ uploadId: row.mux_upload_id, assetId: row.mux_asset_id, replacing: false });
  return waiting;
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

function audit(ctx: UploadCtx, row: VideoRecord, action: string, data: Record<string, unknown>) {
  return ctx.store.audit({
    actor_id: ctx.actorId,
    action,
    entity: 'lesson',
    entity_id: row.lesson_id,
    data,
  });
}

/** An upload without an asset: adopted when Mux has one, cleared when Mux says it is dead. */
async function settleUpload(
  ctx: UploadCtx,
  video: Pick<VideoDeps, 'videos'>,
  mux: MuxClient,
  row: VideoRecord,
  w: Waiting,
): Promise<Outcome> {
  const state = await askMux(mux, w.uploadId);
  if (!state.assetId && !DEAD.has(state.status)) return 'kept';
  const { match, patch } = writeFor(w, state);
  if (!(await video.videos.updateVideo(row.lesson_id, match, patch))) return 'kept';
  const outcome: Outcome = state.assetId ? 'adopted' : 'cleared';
  await audit(ctx, row, outcome === 'adopted' ? 'video.upload_adopted' : 'video.upload_abandoned', {
    upload_id: w.uploadId,
    mux_status: state.status,
    replacing: w.replacing,
  });
  return outcome;
}

/** An upload with its asset: what Mux says of the asset is applied as its event would have been. */
async function finishAsset(
  ctx: UploadCtx,
  video: Pick<VideoDeps, 'videos' | 'mux'>,
  mux: MuxClient,
  row: VideoRecord,
  w: Waiting & { assetId: string },
): Promise<Outcome> {
  const state = await mux.assetState(w.assetId);
  if (state && state.status !== 'ready' && state.status !== 'errored') return 'kept';
  const deps = { video, log: ctx.log, name: ctx.name };
  const result = !state
    ? await assetDeleted(deps, { id: w.assetId, upload_id: w.uploadId })
    : state.status === 'ready'
      ? await assetReady(deps, state)
      : await assetErrored(deps, state);
  if (!result.handled) return 'kept';
  await audit(ctx, row, 'video.asset_settled', {
    asset_id: w.assetId,
    mux_status: state?.status ?? UPLOAD_NOT_FOUND,
    outcome: result.action,
    replacing: w.replacing,
  });
  return 'finished';
}

/** Settles the uploads that still wait after their link's life. Failures are logged, not thrown. */
export async function settleWaitingUploads(
  ctx: UploadCtx,
  video: Pick<VideoDeps, 'videos' | 'mux'>,
): Promise<SettledUploads> {
  const settled: SettledUploads = { adopted: 0, cleared: 0, finished: 0 };
  const { mux } = video;
  if (!mux) return settled;
  const start = ctx.now().getTime();
  const before = new Date(start - VIDEO_UPLOAD_SWEEP_AFTER_S * 1000).toISOString();
  for (const row of await video.videos.waitingUploads(before, UPLOAD_SWEEP_BATCH)) {
    for (const w of waitingUploads(row)) {
      if (ctx.now().getTime() - start >= UPLOAD_SWEEP_BUDGET_MS) return settled;
      try {
        const outcome =
          w.assetId === null
            ? await settleUpload(ctx, video, mux, row, w)
            : await finishAsset(ctx, video, mux, row, { ...w, assetId: w.assetId });
        if (outcome !== 'kept') settled[outcome] += 1;
      } catch (error) {
        ctx.log.error(`${ctx.name}.upload_settle_failed`, { ...safeFailure(error) });
      }
    }
  }
  return settled;
}
