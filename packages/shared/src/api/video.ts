// Requests and answers of the video Edge Functions (W07): mux-upload-url, playback-token, and the
// lesson_videos row the web lesson editor reads for the status. Request objects are strict:
// unknown fields are refused. Times are ISO 8601 strings in UTC. mux-webhook is called by Mux
// only, so its shapes live with the function.
import { z } from 'zod';

// Rules -----------------------------------------------------------------------------------------

/** Lifetime of the signed playback and thumbnail tokens, in seconds (2 hours). */
export const PLAYBACK_TOKEN_TTL_S = 7200;
/** Lifetime of a Mux direct upload URL, in seconds. Mux's limits are 60 to 604800. */
export const UPLOAD_URL_TTL_S = 3600;
/** Private Storage bucket for caption files. Mux fetches them through a short signed URL. */
export const CAPTIONS_BUCKET = 'captions';
/** Largest caption file the bucket accepts, in bytes. */
export const MAX_CAPTIONS_BYTES = 1024 * 1024;

export const VIDEO_STATUSES = ['uploading', 'ready', 'errored'] as const;
export const TEXT_TRACK_STATUSES = ['preparing', 'ready', 'errored', 'deleted', 'skipped'] as const;

// Fields ----------------------------------------------------------------------------------------

export const videoStatusSchema = z.enum(VIDEO_STATUSES);
export const textTrackStatusSchema = z.enum(TEXT_TRACK_STATUSES);

/** A BCP 47 language tag such as `en` or `en-GB`. */
export const languageCodeSchema = z
  .string()
  .trim()
  .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8}){0,2}$/);

/** A caption file in CAPTIONS_BUCKET: `<lesson id>/<file name>.vtt`. */
export const captionsPathSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}\.vtt$/,
  );

/** The storage path the web editor should upload a lesson's caption file to. */
export function captionsPath(lessonId: string, fileName: string): string {
  const base = fileName
    .replace(/\.vtt$/i, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[.-]+/, '')
    .slice(0, 60);
  return `${lessonId}/${base || 'captions'}-${Date.now()}.vtt`;
}

/** A captions track of a lesson's video, as stored in `lesson_videos.text_tracks`. */
export const textTrackSchema = z.object({
  id: z.string(),
  language_code: z.string(),
  name: z.string(),
  closed_captions: z.boolean(),
  status: textTrackStatusSchema,
  storage_path: z.string().nullable(),
  /** When the track was last given to Mux (W49): a track preparing too long is tried again. */
  added_at: z.string().optional(),
  /** How often the track was given to Mux (W49). Missing means once. */
  tries: z.number().int().positive().optional(),
  /** Why the track is errored, in English, for the panel (W49). */
  error_message: z.string().optional(),
});
export type TextTrack = z.infer<typeof textTrackSchema>;

// mux-upload-url --------------------------------------------------------------------------------
// One function for the three editor actions on a lesson's video, chosen by `kind`.

/** Ask for a direct upload URL. With a ready video this starts a replacement: the old video keeps
 * playing until the new one is ready, then it is deleted. */
export const videoUploadRequest = z.strictObject({
  kind: z.literal('video'),
  lesson_id: z.uuid(),
});

/** Add a `.vtt` file already uploaded to CAPTIONS_BUCKET as a text track of the ready video. A
 * track with the same name is replaced. */
export const captionsUploadRequest = z.strictObject({
  kind: z.literal('captions'),
  lesson_id: z.uuid(),
  storage_path: captionsPathSchema,
  language_code: languageCodeSchema,
  name: z.string().trim().min(1).max(60),
  closed_captions: z.boolean().default(false),
});

export const removeCaptionsRequest = z.strictObject({
  kind: z.literal('remove_captions'),
  lesson_id: z.uuid(),
  track_id: z.string().regex(/^[A-Za-z0-9]{1,100}$/),
});

export const muxUploadUrlRequest = z.discriminatedUnion('kind', [
  videoUploadRequest,
  captionsUploadRequest,
  removeCaptionsRequest,
]);
export type MuxUploadUrlRequest = z.input<typeof muxUploadUrlRequest>;

export const videoUploadResponse = z.object({
  kind: z.literal('video'),
  lesson_id: z.uuid(),
  upload_id: z.string(),
  /** PUT the file here (resumable; UpChunk or Mux Uploader work). Secret: do not log it. */
  upload_url: z.url(),
  /** True when a ready video keeps playing until this upload is ready. */
  replacing: z.boolean(),
  expires_at: z.string(),
});

export const captionsUploadResponse = z.object({
  kind: z.literal('captions'),
  lesson_id: z.uuid(),
  track: textTrackSchema,
});

export const removeCaptionsResponse = z.object({
  kind: z.literal('remove_captions'),
  lesson_id: z.uuid(),
  track_id: z.string(),
});

export const muxUploadUrlResponse = z.discriminatedUnion('kind', [
  videoUploadResponse,
  captionsUploadResponse,
  removeCaptionsResponse,
]);
export type MuxUploadUrlResponse = z.infer<typeof muxUploadUrlResponse>;

// playback-token --------------------------------------------------------------------------------

export const playbackTokenRequest = z.strictObject({ lesson_id: z.uuid() });

export const playbackTokenResponse = z.object({
  lesson_id: z.uuid(),
  playback_id: z.string(),
  /** Signed playback token (aud `v`); also covers the captions in the stream. */
  token: z.string(),
  /** Signed thumbnail token (aud `t`), for the default thumbnail without extra parameters. */
  thumbnail_token: z.string(),
  /** `https://stream.mux.com/<playback id>.m3u8?token=<token>` */
  stream_url: z.url(),
  /** `https://image.mux.com/<playback id>/thumbnail.jpg?token=<thumbnail token>` */
  thumbnail_url: z.url(),
  /** When both tokens stop working. Ask for new ones before then. */
  expires_at: z.string(),
  duration_s: z.number().nullable(),
  /** Ready caption tracks, as they appear in the stream. */
  captions: z.array(
    z.object({ language_code: z.string(), name: z.string(), closed_captions: z.boolean() }),
  ),
  /** Text to float over the video: the kid's username, or the adult's display name. */
  watermark: z.string(),
});
export type PlaybackTokenResponse = z.infer<typeof playbackTokenResponse>;

// lesson_videos (read by the web editor with supabase-js; written only by the functions) ---------

export const LESSON_VIDEO_COLUMNS =
  'lesson_id, status, duration_s, mux_playback_id, error_message, next_status, next_error_message, text_tracks, updated_at';

export const lessonVideoRow = z.object({
  lesson_id: z.uuid(),
  status: videoStatusSchema,
  duration_s: z.coerce.number().nullable(),
  mux_playback_id: z.string().nullable(),
  /** Why the current upload failed; null otherwise. */
  error_message: z.string().nullable(),
  /** Status of a replacement upload; null when none is under way. */
  next_status: videoStatusSchema.nullable(),
  next_error_message: z.string().nullable(),
  text_tracks: z.array(textTrackSchema),
  updated_at: z.string(),
});
export type LessonVideoRow = z.infer<typeof lessonVideoRow>;
