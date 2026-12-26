// content-publish (W48, docs/CONTENT_PIPELINE.md): puts a lesson folder of content/ on the project
// for the "Publish lessons" workflow, step by step, so a run can stop anywhere and the next one
// goes on from what is recorded in content_sources.
// - state: what the project holds of each folder, and whether Mux is set up.
// - import: see import.ts.
// - video: a Mux direct upload for the lesson (the editor's rule, _shared/video_uploads.ts).
// - video_done: records the uploaded render's hash once the upload is the lesson's video.
// - tracks: the caption tracks of the ready video settled with Mux (W49, video_reconcile.ts); a
//   pipeline video keeps no English track, its captions are drawn in the frame (adr 0052).
// - narration, narration_upload, narration_cached: see narration.ts.
// - unit_test_state, unit_test: a unit's end-of-unit test, see unit-test.ts (W66c).
// - publish / unpublish: the lesson (with its quiz, exam, section and subject) goes live in one
//   transaction, or back to draft. A lesson staff hid stays hidden while its pack and video are
//   the ones last published (A-10, adr 0057). The workflow publishes only when every step succeeded.
// - withdraw: the pack carries `withdrawn` (adr 0129): a draft nobody can publish until an import
//   of the pack without it. Only a folder this pipeline imported can be withdrawn.
import { AppError, CONTENT_PUBLISH_MAX_BODY_BYTES } from '@ig-skool/shared';
import type { z } from 'zod';
import {
  type PublishOutcome,
  publishedIsCurrent,
  type SourceRow,
} from '../_shared/content_ports.ts';
import type { PipelineSpec } from '../_shared/pipeline.ts';
import { safeFailure } from '../_shared/log_safe.ts';
import { settleTracks } from '../_shared/video_reconcile.ts';
import { startUpload, type UploadCtx } from '../_shared/video_uploads.ts';
import type { PublishDeps } from './deps.ts';
import { importLesson } from './import.ts';
import { narration, narrationCached, narrationUpload } from './narration.ts';
import { input, type output } from './schema.ts';
import { importUnitTest, unitTestState, withdrawUnitTest } from './unit-test.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;
type Of<K extends Input['kind']> = Extract<Input, { kind: K }>;

/** The language of the captions every pipeline render draws in its frame. */
export const FRAME_CAPTIONS_LANGUAGE = 'en';

/** Calls one run may make in an hour: a few per lesson for a few hundred lessons. */
export const CALLS_PER_HOUR = 3000;

function uploadCtx(deps: PublishDeps): UploadCtx {
  return {
    store: deps.store,
    log: deps.log,
    now: deps.now,
    actorId: null,
    name: 'content-publish',
  };
}

async function known(deps: PublishDeps, key: string): Promise<SourceRow> {
  const [row] = await deps.content.sources([key]);
  if (!row) throw new AppError('not_found', 'This lesson folder has not been imported.');
  return row;
}

async function state(deps: PublishDeps, body: Of<'state'>): Promise<Output> {
  const rows = await deps.content.sources(body.sources);
  const lessons = await deps.content.lessonStates(rows.map((r) => r.lesson_id));
  const sources = [];
  for (const row of rows) {
    const lesson = lessons.get(row.lesson_id);
    if (!lesson) continue;
    const video = await deps.video.videos.getVideo(row.lesson_id);
    sources.push({
      source_key: row.source_key,
      lesson_id: row.lesson_id,
      pack_hash: row.pack_hash,
      video_hash: row.video_hash,
      captions_hash: row.captions_hash,
      lesson_status: lesson.status,
      withdrawn: lesson.withdrawn,
      published_current: publishedIsCurrent(row),
      video: video
        ? {
            status: video.status,
            replacing: video.next_status !== null,
            tracks: video.text_tracks.length,
            source:
              row.video_upload_id !== null &&
              (video.mux_upload_id === row.video_upload_id ||
                video.next_upload_id === row.video_upload_id)
                ? ('pipeline' as const)
                : ('manual' as const),
          }
        : null,
    });
  }
  return { kind: 'state', video_enabled: deps.video.mux !== null, sources };
}

async function video(deps: PublishDeps, body: Of<'video'>): Promise<Output> {
  const row = await known(deps, body.source_key);
  const current = await deps.video.videos.getVideo(row.lesson_id);
  const ours =
    row.video_upload_id !== null &&
    (current?.mux_upload_id === row.video_upload_id ||
      current?.next_upload_id === row.video_upload_id);
  if (current?.status === 'ready' && !ours && !body.replace_manual)
    throw new AppError('conflict', 'The lesson has a video uploaded in the panel; it is kept.');
  const started = await startUpload(uploadCtx(deps), deps.video, row.lesson_id);
  return {
    kind: 'video',
    lesson_id: row.lesson_id,
    upload_id: started.upload_id,
    upload_url: started.upload_url,
    replacing: started.replacing,
  };
}

async function videoDone(deps: PublishDeps, body: Of<'video_done'>): Promise<Output> {
  const row = await known(deps, body.source_key);
  const current = await deps.video.videos.getVideo(row.lesson_id);
  if (current?.mux_upload_id !== body.upload_id && current?.next_upload_id !== body.upload_id)
    throw new AppError('conflict', "That upload is no longer the lesson's video.");
  // Captions are drawn in the frame (adr 0052); captions_hash is no longer used.
  await deps.content.saveSource({
    ...row,
    video_hash: body.video_hash,
    video_upload_id: body.upload_id,
    captions_hash: null,
  });
  return { kind: 'video_done', lesson_id: row.lesson_id };
}

async function tracks(deps: PublishDeps, body: Of<'tracks'>): Promise<Output> {
  const row = await known(deps, body.source_key);
  const current = await deps.video.videos.getVideo(row.lesson_id);
  // A video this pipeline made draws its English captions in the frame (adr 0052): an English
  // track would show them twice, so it is removed. Other tracks are settled with Mux.
  const ours = row.video_upload_id !== null && current?.mux_upload_id === row.video_upload_id;
  const settled = await settleTracks(uploadCtx(deps), deps.video, row.lesson_id, {
    removeLanguage: ours ? FRAME_CAPTIONS_LANGUAGE : undefined,
  });
  if (!settled)
    return { kind: 'tracks', lesson_id: row.lesson_id, outcome: 'waiting', removed: 0, tracks: [] };
  const files = settled.removed.flatMap((t) => (t.storage_path ? [t.storage_path] : []));
  try {
    await deps.content.removeCaptions(files);
  } catch (error) {
    deps.log.error('content-publish.captions_remove_failed', { ...safeFailure(error) });
  }
  return {
    kind: 'tracks',
    lesson_id: row.lesson_id,
    outcome: 'settled',
    removed: settled.removed.length,
    tracks: settled.tracks.map((t) => ({
      name: t.name,
      status: t.status,
      tries: t.tries ?? 1,
      error_message: t.error_message ?? null,
    })),
  };
}

const AUDIT_ACTION: Record<PublishOutcome, string> = {
  published: 'content.lesson_published',
  kept_hidden: 'content.lesson_kept_hidden',
  unpublished: 'content.lesson_unpublished',
  withdrawn: 'content.lesson_kept_withdrawn',
};

async function setPublished(
  deps: PublishDeps,
  body: Of<'publish'> | Of<'unpublish'>,
): Promise<Output> {
  const row = await known(deps, body.source_key);
  if (body.kind === 'publish' && !row.pack_hash)
    throw new AppError('conflict', 'The import of this lesson has not finished.');
  const outcome = await deps.content.setPublished(row.lesson_id, body.kind === 'publish');
  const unitHidden = outcome === 'published' && (await deps.content.unitHidden(row.lesson_id));
  await deps.store.audit({
    actor_id: null,
    action: AUDIT_ACTION[outcome],
    entity: 'lesson',
    entity_id: row.lesson_id,
    data: { source: row.source_key },
  });
  return {
    kind: body.kind,
    lesson_id: row.lesson_id,
    status: outcome === 'published' ? 'published' : 'draft',
    outcome,
    unit_hidden: unitHidden,
  };
}

/** The marker of the lesson's pack; withdraw_content_lesson writes audit_log with it. */
async function withdraw(deps: PublishDeps, body: Of<'withdraw'>): Promise<Output> {
  const row = await known(deps, body.source_key);
  const changed = await deps.content.withdraw(row.lesson_id, body.withdrawn);
  return { kind: 'withdraw', lesson_id: row.lesson_id, changed };
}

export const spec: PipelineSpec<typeof input, Output, PublishDeps> = {
  name: 'content-publish',
  input,
  maxBodyBytes: CONTENT_PUBLISH_MAX_BODY_BYTES,
  callsPerHour: CALLS_PER_HOUR,
  run(deps, body) {
    switch (body.kind) {
      case 'state':
        return state(deps, body);
      case 'import':
        return importLesson(deps, body);
      case 'video':
        return video(deps, body);
      case 'video_done':
        return videoDone(deps, body);
      case 'tracks':
        return tracks(deps, body);
      case 'narration':
        return narration(deps, body);
      case 'narration_upload':
        return narrationUpload(deps, body);
      case 'narration_cached':
        return narrationCached(deps, body);
      case 'publish':
      case 'unpublish':
        return setPublished(deps, body);
      case 'withdraw':
        return withdraw(deps, body);
      case 'unit_test_state':
        return unitTestState(deps, body);
      case 'unit_test':
        return importUnitTest(deps, body);
      case 'unit_test_withdraw':
        return withdrawUnitTest(deps, body);
    }
  },
};
