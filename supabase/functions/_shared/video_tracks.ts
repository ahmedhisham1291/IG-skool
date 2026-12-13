// The one way to change a video's caption list (W40). mux-upload-url and mux-webhook both write
// lesson_videos.text_tracks; a write that replaced the whole list could drop the other's change
// when the two interleave. Each write now applies its change to the version it read
// (compare-and-set on tracks_version) and, when another write came first, reads the row again and
// applies the change to the new list.
import type { TextTrack } from '@ig-skool/shared';
import type { VideoRecord, VideoStore } from './video_ports.ts';

/** How often a change is tried again after another write came first. */
export const TRACK_WRITE_TRIES = 4;

/**
 * Applies `change` to the row's caption list and stores it. `change` gets the latest list and
 * returns the new one. Answers the stored row, or null when the video itself changed meanwhile
 * (a replacement went live or the row went) or other writes kept coming first.
 */
export async function changeTracks(
  videos: VideoStore,
  row: VideoRecord,
  change: (tracks: TextTrack[]) => TextTrack[],
): Promise<VideoRecord | null> {
  let current: VideoRecord | null = row;
  for (let i = 0; i < TRACK_WRITE_TRIES && current; i++) {
    const text_tracks = change(current.text_tracks);
    const tracks_version = current.tracks_version + 1;
    const ok = await videos.updateVideo(
      row.lesson_id,
      { mux_upload_id: row.mux_upload_id, tracks_version: current.tracks_version },
      { text_tracks, tracks_version },
    );
    if (ok) return { ...current, text_tracks, tracks_version };
    current = await videos.getVideo(row.lesson_id);
    if (current && current.mux_upload_id !== row.mux_upload_id) return null;
  }
  return null;
}
