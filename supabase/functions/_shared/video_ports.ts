// The data and services the video functions need (W07), as small interfaces.
// `supabase_video.ts` implements the store with the service role; `testing/fake_video.ts` in memory.
import type { TextTrack } from '@ig-skool/shared';
import type { MuxClient } from './mux.ts';
import type { PlaybackSigner } from './mux_crypto.ts';

export type VideoStatus = 'uploading' | 'ready' | 'errored';

/** A lesson_videos row. `next_*` describe a replacement upload while one is under way. */
export interface VideoRecord {
  lesson_id: string;
  mux_upload_id: string | null;
  mux_asset_id: string | null;
  mux_playback_id: string | null;
  duration_s: number | null;
  status: VideoStatus;
  error_message: string | null;
  next_upload_id: string | null;
  next_asset_id: string | null;
  next_status: VideoStatus | null;
  next_error_message: string | null;
  text_tracks: TextTrack[];
  /** Bumped on every write of text_tracks; a writer only applies its list to the version it read. */
  tracks_version: number;
  /** When startUpload made the newest upload link of the row (E-13). */
  upload_started_at: string | null;
}

export type VideoPatch = Partial<Omit<VideoRecord, 'lesson_id'>>;

/** Columns that must still hold these values for a conditional update to apply. */
export type VideoMatch = Partial<
  Pick<
    VideoRecord,
    'mux_upload_id' | 'next_upload_id' | 'tracks_version' | 'mux_asset_id' | 'next_asset_id'
  >
>;

export interface VideoStore {
  lessonExists(lessonId: string): Promise<boolean>;
  getVideo(lessonId: string): Promise<VideoRecord | null>;
  /** The row whose current or next upload is this one. */
  findByUpload(uploadId: string): Promise<VideoRecord | null>;
  /** The row whose current or next asset is this one. */
  findByAsset(assetId: string): Promise<VideoRecord | null>;
  /** The row with this caption track. */
  findByTrack(trackId: string): Promise<VideoRecord | null>;
  /** Inserts a row. False when the lesson has one already. */
  insertVideo(row: VideoRecord): Promise<boolean>;
  /** Updates the row while it still matches `match`. False when it no longer does. */
  updateVideo(lessonId: string, match: VideoMatch, patch: VideoPatch): Promise<boolean>;
  /** Rows whose current or next upload is still `uploading` and started before `startedBefore`. */
  waitingUploads(startedBefore: string, limit: number): Promise<VideoRecord[]>;
}

export interface CaptionFiles {
  /** A signed download URL of a file in the captions bucket; null when there is no such file. */
  signedUrl(path: string, expiresInS: number): Promise<string | null>;
}

/** What the video functions need beyond the common Deps. Mux parts are null while not set up. */
export interface VideoDeps {
  videos: VideoStore;
  captions: CaptionFiles;
  mux: MuxClient | null;
  signer: PlaybackSigner | null;
  webhookSecret: string | null;
  uploadCorsOrigin: string;
}

export const EMPTY_VIDEO: Omit<VideoRecord, 'lesson_id'> = {
  mux_upload_id: null,
  mux_asset_id: null,
  mux_playback_id: null,
  duration_s: null,
  status: 'uploading',
  error_message: null,
  next_upload_id: null,
  next_asset_id: null,
  next_status: null,
  next_error_message: null,
  text_tracks: [],
  tracks_version: 0,
  upload_started_at: null,
};

export const PASSTHROUGH_PREFIX = 'igskool:lesson:';

export function lessonPassthrough(lessonId: string): string {
  return `${PASSTHROUGH_PREFIX}${lessonId}`;
}

/** The lesson id in a passthrough this app wrote; null for anything else. */
export function lessonFromPassthrough(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith(PASSTHROUGH_PREFIX)) return null;
  const id = value.slice(PASSTHROUGH_PREFIX.length);
  return /^[0-9a-f-]{36}$/.test(id) ? id : null;
}
