'use client';

// One video upload at a time: ask the server for a Mux direct upload URL, then send the file
// from the browser with progress. Mux not set up is its own state, so the panel can say so.

import type { ErrorCode } from '@ig-skool/shared';
import { isAppError } from '@ig-skool/shared';
import * as React from 'react';

import { failureOfThrow } from '@/lib/results';
import type { UploadFile, VideoActions } from '../model/types';

export type UploadState =
  | { kind: 'idle' }
  | { kind: 'starting'; fileName: string }
  | { kind: 'sending'; fileName: string; progress: number; replacing: boolean }
  | { kind: 'sent'; replacing: boolean }
  | { kind: 'cancelled' }
  | { kind: 'failed'; code: ErrorCode | 'upload' | 'not_video'; ref?: string };

export function useUpload(
  lessonId: string,
  startUpload: VideoActions['startUpload'],
  uploadFile: UploadFile,
  initial: UploadState = { kind: 'idle' },
) {
  const [state, setState] = React.useState<UploadState>(initial);
  const abort = React.useRef<AbortController | null>(null);

  React.useEffect(() => () => abort.current?.abort(), []);

  const start = React.useCallback(
    async (file: File) => {
      setState({ kind: 'starting', fileName: file.name });
      const started = await startUpload(lessonId).catch(failureOfThrow);
      if (!started.ok) {
        return setState({ kind: 'failed', code: started.code, ref: started.ref });
      }
      const { uploadUrl, replacing } = started.data;
      const controller = new AbortController();
      abort.current = controller;
      setState({ kind: 'sending', fileName: file.name, progress: 0, replacing });
      try {
        await uploadFile(uploadUrl, file, {
          signal: controller.signal,
          onProgress: (progress) =>
            setState((s) => (s.kind === 'sending' ? { ...s, progress } : s)),
        });
        setState({ kind: 'sent', replacing });
      } catch (error) {
        if (controller.signal.aborted) setState({ kind: 'cancelled' });
        else setState({ kind: 'failed', code: isAppError(error) ? error.code : 'upload' });
      } finally {
        abort.current = null;
      }
    },
    [lessonId, startUpload, uploadFile],
  );

  const cancel = React.useCallback(() => abort.current?.abort(), []);
  /** A chosen file that is not a video: nothing is sent, the panel says why. */
  const refuse = React.useCallback(() => setState({ kind: 'failed', code: 'not_video' }), []);

  return { state, start, cancel, refuse };
}
