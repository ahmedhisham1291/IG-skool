// content-publish (W48, docs/CONTENT_PIPELINE.md): puts a lesson folder of content/ on the project
// for the "Publish lessons" workflow, step by step, so a run can stop anywhere and the next one
// goes on from what is recorded in content_sources.
// - state: what the project holds of each folder, and whether Mux is set up.
// - import: see import.ts.
// - video: a Mux direct upload for the lesson (the editor's rule, _shared/video_uploads.ts).
// - video_done: records the uploaded render's hash once the upload is the lesson's video.
// - captions: the render's captions into the captions bucket and onto the ready video.
// - narration, narration_upload, narration_cached: see narration.ts.
// - publish / unpublish: the lesson (with its quiz, exam, section and subject) goes live or back
//   to draft. The workflow publishes only when every step succeeded.
import { AppError, CONTENT_PUBLISH_MAX_BODY_BYTES, captionsPath } from '@ig-skool/shared';
import type { z } from 'zod';
import type { SourceRow } from '../_shared/content_ports.ts';
import type { PipelineSpec } from '../_shared/pipeline.ts';
import { addCaptions, startUpload, type UploadCtx } from '../_shared/video_uploads.ts';
import type { PublishDeps } from './deps.ts';
import { importLesson } from './import.ts';
import { narration, narrationCached, narrationUpload } from './narration.ts';
import { input, type output } from './schema.ts';

type Input = z.infer<typeof input>;
type Output = z.infer<typeof output>;
type Of<K extends Input['kind']> = Extract<Input, { kind: K }>;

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
  const statuses = await deps.content.lessonStatus(rows.map((r) => r.lesson_id));
  const sources = [];
  for (const row of rows) {
    const status = statuses.get(row.lesson_id);
    if (!status) continue;
    const video = await deps.video.videos.getVideo(row.lesson_id);
    sources.push({
      source_key: row.source_key,
      lesson_id: row.lesson_id,
      pack_hash: row.pack_hash,
      video_hash: row.video_hash,
      captions_hash: row.captions_hash,
      lesson_status: status,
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
  // A new video loses its captions (mux-webhook): they are added again after it is ready.
  await deps.content.saveSource({
    ...row,
    video_hash: body.video_hash,
    video_upload_id: body.upload_id,
    captions_hash: null,
  });
  return { kind: 'video_done', lesson_id: row.lesson_id };
}

async function captions(deps: PublishDeps, body: Of<'captions'>): Promise<Output> {
  const row = await known(deps, body.source_key);
  const current = await deps.video.videos.getVideo(row.lesson_id);
  if (!current || current.status !== 'ready' || current.next_status !== null)
    throw new AppError('conflict', 'Captions need a ready video.');
  const path = captionsPath(row.lesson_id, 'English.vtt');
  if (!(await deps.content.storeCaptions(path, body.vtt)))
    throw new AppError('internal', 'The caption file could not be stored.');
  const track = await addCaptions(uploadCtx(deps), deps.video, {
    lesson_id: row.lesson_id,
    storage_path: path,
    language_code: 'en',
    name: 'English',
    closed_captions: false,
  });
  await deps.content.saveSource({ ...row, captions_hash: body.captions_hash });
  return { kind: 'captions', lesson_id: row.lesson_id, track_id: track.id };
}

async function setPublished(
  deps: PublishDeps,
  body: Of<'publish'> | Of<'unpublish'>,
): Promise<Output> {
  const row = await known(deps, body.source_key);
  if (body.kind === 'publish' && !row.pack_hash)
    throw new AppError('conflict', 'The import of this lesson has not finished.');
  const live = body.kind === 'publish';
  await deps.content.setPublished(row.lesson_id, live);
  await deps.store.audit({
    actor_id: null,
    action: live ? 'content.lesson_published' : 'content.lesson_unpublished',
    entity: 'lesson',
    entity_id: row.lesson_id,
    data: { source: row.source_key },
  });
  return { kind: body.kind, lesson_id: row.lesson_id, status: live ? 'published' : 'draft' };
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
      case 'captions':
        return captions(deps, body);
      case 'narration':
        return narration(deps, body);
      case 'narration_upload':
        return narrationUpload(deps, body);
      case 'narration_cached':
        return narrationCached(deps, body);
      case 'publish':
      case 'unpublish':
        return setPublished(deps, body);
    }
  },
};
