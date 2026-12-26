// Requests and answers of content-publish (W48, docs/CONTENT_PIPELINE.md): the function the
// "Publish lessons" workflow calls to put a lesson folder of content/ on a project. It is called
// with the key of one publishing run, never by an app. Request objects are strict.
import { z } from 'zod';
import { LESSON_PACK_MAX_BYTES } from '../lesson-pack/pack.ts';
import { PACK_FILES_MAX } from '../lesson-pack/pack-files.ts';
import { withdrawnSchema } from '../lesson-pack/withdrawn.ts';
import { schoolYearSchema } from '../school-year.ts';
import {
  position,
  publishPlacementsSchema,
  publishSectionSchema,
  publishSubjectSchema,
  sha256Hex,
  SLUG_SOURCE,
  withdrawnState,
} from './content-publish-parts.ts';
import { unitTestRequests, unitTestResponses } from './content-publish-units.ts';
import { textTrackStatusSchema, videoStatusSchema } from './video.ts';

/** Largest request body: a pack (1 MB at most) and its pictures (1.9 MB at most) in base64. */
export const CONTENT_PUBLISH_MAX_BODY_BYTES = 4 * 1024 * 1024;
/** Most lesson folders one state request may ask about. */
export const CONTENT_STATE_MAX = 200;

const slug = SLUG_SOURCE;

/** A lesson folder of content/: `year-<n>/<unit folder>/<lesson folder>`. */
export const contentSourceKeySchema = z
  .string()
  .max(200)
  .regex(new RegExp(`^year-(7|8|9|10|11|12)/${slug}/${slug}$`));

const sourceKey = contentSourceKeySchema;

export const contentPublishRequest = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('state'),
    sources: z.array(sourceKey).min(1).max(CONTENT_STATE_MAX),
  }),
  z.strictObject({
    kind: z.literal('import'),
    source_key: sourceKey,
    school_year: schoolYearSchema,
    subject: publishSubjectSchema,
    section: publishSectionSchema,
    /** The other units the lesson is also shown in (W181); left out: none. */
    also: publishPlacementsSchema.optional(),
    position,
    pack_hash: sha256Hex,
    pack_text: z.string().min(1).max(LESSON_PACK_MAX_BYTES),
    pictures: z
      .array(
        z.strictObject({
          file: z.string().min(1).max(100),
          data_base64: z
            .string()
            .max(2_800_000)
            .regex(/^[A-Za-z0-9+/]*={0,2}$/),
        }),
      )
      .max(PACK_FILES_MAX),
  }),
  z.strictObject({
    kind: z.literal('video'),
    source_key: sourceKey,
    /** A ready video uploaded in the panel is kept unless this is true. */
    replace_manual: z.boolean().default(false),
  }),
  z.strictObject({
    kind: z.literal('video_done'),
    source_key: sourceKey,
    upload_id: z.string().regex(/^[A-Za-z0-9]{1,128}$/),
    video_hash: sha256Hex,
  }),
  /**
   * Settles the caption tracks of the lesson's ready video with Mux (W49): an English track on a
   * pipeline-made video is removed (its captions are drawn in the frame, adr 0052), any other
   * track still preparing is asked of Mux and recorded, and given again when Mux lost it.
   */
  z.strictObject({ kind: z.literal('tracks'), source_key: sourceKey }),
  z.strictObject({
    kind: z.literal('narration'),
    items: z
      .array(z.strictObject({ source_key: sourceKey, narration_hash: sha256Hex }))
      .min(1)
      .max(CONTENT_STATE_MAX),
  }),
  z.strictObject({
    kind: z.literal('narration_upload'),
    source_key: sourceKey,
    narration_hash: sha256Hex,
  }),
  z.strictObject({
    kind: z.literal('narration_cached'),
    source_key: sourceKey,
    narration_hash: sha256Hex,
  }),
  z.strictObject({ kind: z.literal('publish'), source_key: sourceKey }),
  z.strictObject({ kind: z.literal('unpublish'), source_key: sourceKey }),
  /**
   * The lesson's pack carries `withdrawn` (docs/adr/0129): a draft nobody can publish until the
   * pack is imported without it. Changes and logs nothing when the marker is already there.
   */
  z.strictObject({
    kind: z.literal('withdraw'),
    source_key: sourceKey,
    withdrawn: withdrawnSchema,
  }),
  ...unitTestRequests,
]);
export type ContentPublishRequest = z.infer<typeof contentPublishRequest>;

/** What a project holds of one lesson folder. */
export const contentSourceState = z.object({
  source_key: z.string(),
  lesson_id: z.uuid(),
  /** Null while an import has not finished. */
  pack_hash: sha256Hex.nullable(),
  video_hash: sha256Hex.nullable(),
  captions_hash: sha256Hex.nullable(),
  lesson_status: z.enum(['draft', 'published']),
  /** True when the pack and video hashes are the ones recorded when the pipeline last published it. */
  published_current: z.boolean(),
  /** The marker the project holds (docs/adr/0129). Absent from a function deployed before it. */
  withdrawn: withdrawnState,
  /**
   * The lesson's video: null without one. `replacing` while a newer upload is processed. `source`:
   * `pipeline` when its upload is the one this pipeline made, `manual` when someone uploaded it in
   * the panel (the pipeline then keeps it).
   */
  video: z
    .object({
      status: videoStatusSchema,
      replacing: z.boolean(),
      tracks: z.number().int(),
      source: z.enum(['pipeline', 'manual']),
    })
    .nullable(),
});
export type ContentSourceState = z.infer<typeof contentSourceState>;

/** An edit made to a handed-over recording before scenes are found: a silence put in. */
export const narrationEditSchema = z.strictObject({
  insert_silence_at_s: z.number().min(0).max(7200),
  duration_s: z.number().gt(0).max(10),
});
export type NarrationEdit = z.infer<typeof narrationEditSchema>;

export const contentPublishResponse = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('state'),
    /** False while Mux is not set up on the project: no upload is possible. */
    video_enabled: z.boolean(),
    sources: z.array(contentSourceState),
  }),
  z.object({ kind: z.literal('import'), lesson_id: z.uuid(), created: z.boolean() }),
  z.object({
    kind: z.literal('video'),
    lesson_id: z.uuid(),
    upload_id: z.string(),
    /** A signed upload address: never log it. */
    upload_url: z.url(),
    replacing: z.boolean(),
  }),
  z.object({ kind: z.literal('video_done'), lesson_id: z.uuid() }),
  z.object({
    kind: z.literal('narration'),
    items: z.array(
      z.object({
        source_key: z.string(),
        narration_hash: sha256Hex,
        /** A 10-minute signed address of the kept recording; null when none is kept. */
        cached_url: z.url().nullable(),
        /** A recording handed over for this text and not yet kept; never log its address. */
        handover: z.object({ url: z.url(), edits: z.array(narrationEditSchema) }).nullable(),
        /** True when a recording was handed over for another text (the script changed). */
        handover_out_of_date: z.boolean(),
        /** True when some recording of this lesson is kept: its video has a voice. */
        kept_any: z.boolean(),
      }),
    ),
  }),
  z.object({ kind: z.literal('narration_upload'), upload_url: z.url() }),
  z.object({ kind: z.literal('narration_cached'), source_key: z.string() }),
  z.object({
    kind: z.literal('tracks'),
    lesson_id: z.uuid(),
    /** `waiting`: the video is not ready yet; `settled`: every track was looked at. */
    outcome: z.enum(['waiting', 'settled']),
    removed: z.number().int(),
    tracks: z.array(
      z.object({
        name: z.string(),
        status: textTrackStatusSchema,
        tries: z.number().int(),
        error_message: z.string().nullable(),
      }),
    ),
  }),
  z.object({
    kind: z.enum(['publish', 'unpublish']),
    lesson_id: z.uuid(),
    status: z.enum(['draft', 'published']),
    /**
     * kept_hidden: staff set the lesson back to draft and its pack and video have not changed.
     * withdrawn: the lesson carries the marker, so it was not published.
     */
    outcome: z.enum(['published', 'kept_hidden', 'unpublished', 'withdrawn']),
    /**
     * True when the lesson was published inside a section or subject that staff hid: it stays
     * hidden until staff show it (adr 0074). Absent from a function deployed before that.
     */
    unit_hidden: z.boolean().default(false),
  }),
  z.object({
    kind: z.literal('withdraw'),
    lesson_id: z.uuid(),
    /** False when the project already held this marker. */
    changed: z.boolean(),
  }),
  ...unitTestResponses,
]);
export type ContentPublishResponse = z.infer<typeof contentPublishResponse>;
