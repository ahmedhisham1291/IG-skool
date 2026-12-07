// What the video panel shows, worked out from the lesson_videos row (docs/adr/0011). The row's
// `uploading` covers both the browser sending the file and Mux preparing it; while this page is
// sending, the panel shows the progress instead.

import type { LessonVideoRow, TextTrack } from '@ig-skool/shared';

export type VideoPhase = 'none' | 'processing' | 'ready' | 'errored';

export interface VideoView {
  phase: VideoPhase;
  durationS: number | null;
  /** A replacement upload under way or failed, while the current video keeps playing. */
  replacement: 'processing' | 'errored' | null;
  /** Caption tracks that still exist. */
  tracks: TextTrack[];
  canAddCaptions: boolean;
  canPreview: boolean;
}

export function videoView(row: LessonVideoRow | null): VideoView {
  if (!row) {
    return {
      phase: 'none',
      durationS: null,
      replacement: null,
      tracks: [],
      canAddCaptions: false,
      canPreview: false,
    };
  }
  const phase: VideoPhase =
    row.status === 'ready' ? 'ready' : row.status === 'errored' ? 'errored' : 'processing';
  const replacement =
    row.next_status === 'uploading'
      ? 'processing'
      : row.next_status === 'errored'
        ? 'errored'
        : null;
  return {
    phase,
    durationS: row.duration_s,
    replacement,
    tracks: row.text_tracks.filter((track) => track.status !== 'deleted'),
    canAddCaptions: phase === 'ready',
    canPreview: phase === 'ready' && row.mux_playback_id !== null,
  };
}

/** Poll while Mux is still working on the video, its replacement or a caption track. */
export function shouldPoll(row: LessonVideoRow | null): boolean {
  if (!row) return false;
  return (
    row.status === 'uploading' ||
    row.next_status === 'uploading' ||
    row.text_tracks.some((track) => track.status === 'preparing')
  );
}

export const POLL_MS = 5000;

/** A caption file the bucket accepts: WebVTT, at most 1 MB. */
export function isCaptionFile(file: { name: string; size: number }, maxBytes: number): boolean {
  return /\.vtt$/i.test(file.name) && file.size > 0 && file.size <= maxBytes;
}

export function isVideoFile(file: { type: string; name: string }): boolean {
  return file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(file.name);
}
