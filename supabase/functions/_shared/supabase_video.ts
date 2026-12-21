// The real VideoStore and CaptionFiles on supabase-js with the service role.
import type { SupabaseClient } from '@supabase/supabase-js';
import { CAPTIONS_BUCKET, type TextTrack } from '@ig-skool/shared';
import type {
  CaptionFiles,
  VideoMatch,
  VideoPatch,
  VideoRecord,
  VideoStore,
} from './video_ports.ts';

const COLUMNS =
  'lesson_id, mux_upload_id, mux_asset_id, mux_playback_id, duration_s, status, error_message, ' +
  'next_upload_id, next_asset_id, next_status, next_error_message, text_tracks, tracks_version, ' +
  'upload_started_at';

type Result<T> = { data: T; error: { message: string; code?: string } | null };

function check<T>(result: Result<T>, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

function toRecord(row: Record<string, unknown> | null): VideoRecord | null {
  if (!row) return null;
  return {
    ...(row as unknown as VideoRecord),
    duration_s: row.duration_s === null ? null : Number(row.duration_s),
    text_tracks: Array.isArray(row.text_tracks) ? (row.text_tracks as TextTrack[]) : [],
    tracks_version: Number(row.tracks_version ?? 0),
  };
}

export class SupabaseVideoStore implements VideoStore {
  constructor(private readonly db: SupabaseClient) {}

  async lessonExists(lessonId: string): Promise<boolean> {
    const res = await this.db.from('lessons').select('id').eq('id', lessonId).maybeSingle();
    return check(res, 'lessons.select') !== null;
  }

  async #one(column: string, value: string): Promise<VideoRecord | null> {
    const res = await this.db.from('lesson_videos').select(COLUMNS).eq(column, value).maybeSingle();
    return toRecord(check(res, 'lesson_videos.select') as Record<string, unknown> | null);
  }

  getVideo(lessonId: string): Promise<VideoRecord | null> {
    return this.#one('lesson_id', lessonId);
  }

  async findByUpload(uploadId: string): Promise<VideoRecord | null> {
    return (
      (await this.#one('mux_upload_id', uploadId)) ?? (await this.#one('next_upload_id', uploadId))
    );
  }

  async findByAsset(assetId: string): Promise<VideoRecord | null> {
    return (
      (await this.#one('mux_asset_id', assetId)) ?? (await this.#one('next_asset_id', assetId))
    );
  }

  async findByTrack(trackId: string): Promise<VideoRecord | null> {
    // W49: the jsonb value goes as JSON text. `.contains(column, array)` writes a Postgres array
    // literal (`cs.{[object Object]}`), which jsonb refuses, so every track event failed.
    const res = await this.db
      .from('lesson_videos')
      .select(COLUMNS)
      .filter('text_tracks', 'cs', JSON.stringify([{ id: trackId }]))
      .limit(1);
    const rows = (check(res, 'lesson_videos.select') ?? []) as unknown as Record<string, unknown>[];
    return toRecord(rows[0] ?? null);
  }

  async insertVideo(row: VideoRecord): Promise<boolean> {
    const res = await this.db.from('lesson_videos').insert(row);
    if (res.error?.code === '23505') return false;
    check(res, 'lesson_videos.insert');
    return true;
  }

  async updateVideo(lessonId: string, match: VideoMatch, patch: VideoPatch): Promise<boolean> {
    let query = this.db.from('lesson_videos').update(patch).eq('lesson_id', lessonId);
    for (const [column, value] of Object.entries(match)) {
      query = value === null ? query.is(column, null) : query.eq(column, value);
    }
    const res = await query.select('lesson_id');
    return (check(res, 'lesson_videos.update') ?? []).length > 0;
  }

  async waitingUploads(startedBefore: string, limit: number): Promise<VideoRecord[]> {
    const res = await this.db
      .from('lesson_videos')
      .select(COLUMNS)
      .lt('upload_started_at', startedBefore)
      .or(
        'and(status.eq.uploading,mux_upload_id.not.is.null),' +
          'and(next_status.eq.uploading,next_upload_id.not.is.null)',
      )
      .order('upload_started_at')
      .limit(limit);
    const rows = (check(res, 'lesson_videos.select') ?? []) as unknown as Record<string, unknown>[];
    return rows.map((r) => toRecord(r) as VideoRecord);
  }
}

export class SupabaseCaptionFiles implements CaptionFiles {
  constructor(private readonly db: SupabaseClient) {}

  async signedUrl(path: string, expiresInS: number): Promise<string | null> {
    const res = await this.db.storage.from(CAPTIONS_BUCKET).createSignedUrl(path, expiresInS);
    if (res.error) {
      const status = (res.error as { statusCode?: string | number }).statusCode;
      if (String(status) === '404' || /not found/i.test(res.error.message)) return null;
      throw new Error(`captions.sign: ${res.error.message}`);
    }
    return res.data?.signedUrl ?? null;
  }
}
