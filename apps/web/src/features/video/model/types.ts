// The video panel's data and the actions it calls, passed as props so the gallery and the tests
// can use stand-ins.

import type { LessonVideoRow } from '@ig-skool/shared';

import type { ActionResult } from '@/lib/action-result';

export interface StartedUpload {
  uploadUrl: string;
  replacing: boolean;
}

export interface Playback {
  streamUrl: string;
  posterUrl: string;
  watermark: string;
  expiresAt: string;
}

export interface VideoActions {
  refresh: (lessonId: string) => Promise<ActionResult<LessonVideoRow | null>>;
  startUpload: (lessonId: string) => Promise<ActionResult<StartedUpload>>;
  /** FormData with `lessonId` and `file` (a .vtt). */
  addCaptions: (form: FormData) => Promise<ActionResult<LessonVideoRow | null>>;
  removeCaptions: (input: {
    lessonId: string;
    trackId: string;
  }) => Promise<ActionResult<LessonVideoRow | null>>;
  playback: (lessonId: string) => Promise<ActionResult<Playback>>;
}

/** Sends the file to the upload URL and reports progress from 0 to 1. */
export type UploadFile = (
  url: string,
  file: File,
  options: { onProgress: (fraction: number) => void; signal: AbortSignal },
) => Promise<void>;
