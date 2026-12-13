// Requests and answers of content-publish (W48, docs/CONTENT_PIPELINE.md): the function the
// "Publish lessons" workflow calls to put a lesson folder of content/ on a project. It is called
// with the key of one publishing run, never by an app. Request objects are strict.
import { z } from 'zod';
import { LESSON_PACK_MAX_BYTES } from '../lesson-pack/pack.ts';
import { PACK_FILES_MAX } from '../lesson-pack/pack-files.ts';
import { schoolYearSchema } from '../school-year.ts';
import { MAX_CAPTIONS_BYTES, videoStatusSchema } from './video.ts';

/** Largest request body: a pack (1 MB at most) and its pictures (1.9 MB at most) in base64. */
export const CONTENT_PUBLISH_MAX_BODY_BYTES = 4 * 1024 * 1024;
/** Most lesson folders one state request may ask about. */
export const CONTENT_STATE_MAX = 200;

const sha256Hex = z.string().regex(/^[0-9a-f]{64}$/);
const slug = /[a-z0-9]+(-[a-z0-9]+)*/.source;

/** A lesson folder of content/: `year-<n>/<unit folder>/<lesson folder>`. */
export const contentSourceKeySchema = z
  .string()
  .max(200)
  .regex(new RegExp(`^year-(7|8|9|10|11|12)/${slug}/${slug}$`));

const sourceKey = contentSourceKeySchema;
const position = z.number().int().min(0).max(10_000);
const title = z.string().trim().min(1).max(120);

export const contentPublishRequest = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('state'),
    sources: z.array(sourceKey).min(1).max(CONTENT_STATE_MAX),
  }),
  z.strictObject({
    kind: z.literal('import'),
    source_key: sourceKey,
    school_year: schoolYearSchema,
    subject: z.strictObject({
      slug: z
        .string()
        .max(60)
        .regex(new RegExp(`^${slug}$`)),
      title,
    }),
    section: z.strictObject({ title, position }),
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
  z.strictObject({
    kind: z.literal('captions'),
    source_key: sourceKey,
    vtt: z.string().min(6).max(MAX_CAPTIONS_BYTES).startsWith('WEBVTT'),
    captions_hash: sha256Hex,
  }),
  z.strictObject({ kind: z.literal('publish'), source_key: sourceKey }),
  z.strictObject({ kind: z.literal('unpublish'), source_key: sourceKey }),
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
  z.object({ kind: z.literal('captions'), lesson_id: z.uuid(), track_id: z.string() }),
  z.object({
    kind: z.enum(['publish', 'unpublish']),
    lesson_id: z.uuid(),
    status: z.enum(['draft', 'published']),
  }),
]);
export type ContentPublishResponse = z.infer<typeof contentPublishResponse>;
