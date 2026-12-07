// The video functions of W07 and W11: signed playback tokens (docs/adr/0011) and the progress
// heartbeat (docs/adr/0007). The token is a secret for two hours: never log it.

import {
  playbackTokenRequest,
  playbackTokenResponse,
  saveProgressRequest,
  saveProgressResponse,
  type PlaybackTokenResponse,
  type SaveProgressRequest,
  type SaveProgressResponse,
} from '@ig-skool/shared';
import { functionParser } from '@/lib/db';
import { callFunction } from '@/lib/functions';

export async function fetchPlayback(lessonId: string): Promise<PlaybackTokenResponse> {
  const body = playbackTokenRequest.parse({ lesson_id: lessonId });
  return callFunction('playback-token', body, {
    parse: functionParser(playbackTokenResponse, 'playback-token'),
  });
}

export async function saveProgress(request: SaveProgressRequest): Promise<SaveProgressResponse> {
  const body = saveProgressRequest.parse(request);
  return callFunction('save-progress', body, {
    parse: functionParser(saveProgressResponse, 'save-progress'),
  });
}
