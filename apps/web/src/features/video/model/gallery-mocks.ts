// An invented lesson video row for the gallery.

import type { LessonVideoRow } from '@ig-skool/shared';

export const MOCK_LESSON_ID = '40000020-0000-4000-8000-000000000000';

const row = (fields: Partial<LessonVideoRow>): LessonVideoRow => ({
  lesson_id: MOCK_LESSON_ID,
  status: 'ready',
  duration_s: 754,
  mux_playback_id: 'mock-playback',
  error_message: null,
  next_status: null,
  next_error_message: null,
  text_tracks: [],
  updated_at: '2026-12-06T16:10:00Z',
  ...fields,
});

export const mockVideoReady = row({
  text_tracks: [
    {
      id: 'track1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'ready',
      storage_path: `${MOCK_LESSON_ID}/area-of-a-circle.vtt`,
    },
  ],
});
