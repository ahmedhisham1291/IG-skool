'use client';

// The lesson's video row, kept fresh: polled every 5 seconds while Mux is working and the tab
// is visible, and replaced by what each action returns.

import type { LessonVideoRow } from '@ig-skool/shared';
import * as React from 'react';

import { POLL_MS, shouldPoll } from '../model/status';
import type { VideoActions } from '../model/types';

export function useVideoRow(
  lessonId: string,
  initial: LessonVideoRow | null,
  refresh: VideoActions['refresh'],
  /** Poll even when the row says nothing is under way (right after an upload starts). */
  expectChange: boolean,
) {
  const [row, setRow] = React.useState(initial);
  const polling = expectChange || shouldPoll(row);

  React.useEffect(() => {
    if (!polling) return;
    let stopped = false;
    const tick = async () => {
      if (document.visibilityState !== 'visible') return;
      const result = await refresh(lessonId).catch(() => null);
      if (!stopped && result?.ok) setRow(result.data);
    };
    const timer = window.setInterval(() => void tick(), POLL_MS);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [polling, lessonId, refresh]);

  return { row, setRow, polling };
}
