import type { LessonVideoRow } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { isCaptionFile, isVideoFile, shouldPoll, videoView } from './status';

const row = (fields: Partial<LessonVideoRow> = {}): LessonVideoRow => ({
  lesson_id: '20000000-0000-4000-8000-000000000003',
  status: 'ready',
  duration_s: 600,
  mux_playback_id: 'play1',
  error_message: null,
  next_status: null,
  next_error_message: null,
  text_tracks: [],
  updated_at: '2026-12-07T10:00:00Z',
  ...fields,
});
const track = (status: 'preparing' | 'ready' | 'deleted') => ({
  id: `t${status}`,
  language_code: 'en',
  name: 'English',
  closed_captions: false,
  status,
  storage_path: null,
});

describe('video view', () => {
  it('has nothing to show or poll without a row', () => {
    expect(videoView(null)).toMatchObject({ phase: 'none', canPreview: false });
    expect(shouldPoll(null)).toBe(false);
  });

  it('polls while Mux prepares the video, its replacement or a caption track', () => {
    expect(shouldPoll(row({ status: 'uploading', mux_playback_id: null }))).toBe(true);
    expect(shouldPoll(row({ next_status: 'uploading' }))).toBe(true);
    expect(shouldPoll(row({ text_tracks: [track('preparing')] }))).toBe(true);
    expect(shouldPoll(row({ text_tracks: [track('ready')] }))).toBe(false);
  });

  it('keeps the current video playable during a replacement', () => {
    const view = videoView(row({ next_status: 'uploading' }));
    expect(view).toMatchObject({ phase: 'ready', replacement: 'processing', canPreview: true });
    expect(videoView(row({ next_status: 'errored' })).replacement).toBe('errored');
  });

  it('adds captions only to a ready video and hides removed tracks', () => {
    expect(videoView(row({ status: 'uploading' })).canAddCaptions).toBe(false);
    expect(videoView(row({ text_tracks: [track('ready'), track('deleted')] })).tracks).toHaveLength(
      1,
    );
  });

  it('checks the files before anything is sent', () => {
    expect(isCaptionFile({ name: 'lesson.VTT', size: 2000 }, 1024 * 1024)).toBe(true);
    expect(isCaptionFile({ name: 'lesson.srt', size: 2000 }, 1024 * 1024)).toBe(false);
    expect(isCaptionFile({ name: 'big.vtt', size: 2 * 1024 * 1024 }, 1024 * 1024)).toBe(false);
    expect(isVideoFile({ type: 'video/mp4', name: 'a.mp4' })).toBe(true);
    expect(isVideoFile({ type: '', name: 'clip.MOV' })).toBe(true);
    expect(isVideoFile({ type: 'image/png', name: 'a.png' })).toBe(false);
  });
});
