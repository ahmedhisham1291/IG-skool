import { describe, expect, it } from 'vitest';
import {
  captionsPath,
  captionsPathSchema,
  lessonVideoRow,
  muxUploadUrlRequest,
  playbackTokenRequest,
} from './video.ts';

const LESSON = '50000000-0000-4000-8000-000000000001';

describe('mux-upload-url requests', () => {
  it('accepts the three kinds', () => {
    expect(muxUploadUrlRequest.safeParse({ kind: 'video', lesson_id: LESSON }).success).toBe(true);
    const captions = muxUploadUrlRequest.parse({
      kind: 'captions',
      lesson_id: LESSON,
      storage_path: `${LESSON}/english.vtt`,
      language_code: 'en-GB',
      name: ' English ',
    });
    expect(captions).toMatchObject({ name: 'English', closed_captions: false });
    expect(
      muxUploadUrlRequest.safeParse({ kind: 'remove_captions', lesson_id: LESSON, track_id: 'Ab1' })
        .success,
    ).toBe(true);
  });

  it('refuses unknown kinds, unknown fields and bad values', () => {
    for (const body of [
      { kind: 'drm', lesson_id: LESSON },
      { kind: 'video', lesson_id: LESSON, playback_policy: 'public' },
      { kind: 'video', lesson_id: 'x' },
      {
        kind: 'captions',
        lesson_id: LESSON,
        storage_path: `${LESSON}/a.vtt`,
        language_code: 'English',
        name: 'English',
      },
      { kind: 'remove_captions', lesson_id: LESSON, track_id: '../x' },
    ]) {
      expect(muxUploadUrlRequest.safeParse(body).success).toBe(false);
    }
    expect(playbackTokenRequest.safeParse({ lesson_id: LESSON, kid_id: LESSON }).success).toBe(
      false,
    );
  });
});

describe('caption paths', () => {
  it('builds a valid path under the lesson from any file name', () => {
    for (const name of ['English captions.VTT', '../../etc/passwd', '.vtt', 'دروس.vtt']) {
      const path = captionsPath(LESSON, name);
      expect(path.startsWith(`${LESSON}/`)).toBe(true);
      expect(captionsPathSchema.safeParse(path).success).toBe(true);
    }
  });

  it('refuses paths that leave the lesson folder or are not .vtt', () => {
    for (const path of [`${LESSON}/../a.vtt`, `${LESSON}/a.srt`, 'a.vtt', `${LESSON}/x/a.vtt`]) {
      expect(captionsPathSchema.safeParse(path).success).toBe(false);
    }
  });
});

describe('lesson_videos rows', () => {
  it('reads numeric strings and the tracks', () => {
    const row = lessonVideoRow.parse({
      lesson_id: LESSON,
      status: 'ready',
      duration_s: '312.457',
      mux_playback_id: 'p1',
      error_message: null,
      next_status: 'uploading',
      next_error_message: null,
      text_tracks: [
        {
          id: 't1',
          language_code: 'en',
          name: 'English',
          closed_captions: false,
          status: 'ready',
          storage_path: `${LESSON}/a.vtt`,
        },
      ],
      updated_at: '2026-12-07T10:00:00Z',
    });
    expect(row.duration_s).toBe(312.457);
  });
});
