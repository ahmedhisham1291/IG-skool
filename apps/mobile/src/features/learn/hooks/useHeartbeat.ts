// The save-progress heartbeat: every 30 seconds while the video plays, and on pause, at the end,
// when the app goes to the background, when the lesson screen loses focus and when it closes.
// Failed saves are not retried on their own: a body counts as sent only once the server took it,
// so the next flush sends every part watched since the lesson opened again. Each body is kept on
// the phone under the kid's id before it is sent, and what the lesson kept earlier comes back into
// it, so a save that fails after the lesson closed is sent later (docs/adr/0071).
import { mergeRanges, type SaveProgressRequest, type SaveProgressResponse } from '@ig-skool/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useCurrentUserId } from '@/features/auth';
import { currentUserId } from '@/lib/session';
import { haptics } from '@/ui';
import { learnKeys } from '../api/keys';
import {
  forgetProgress,
  keepProgress,
  pendingProgress,
  settleFailedSave,
} from '../api/progressOutbox';
import { saveProgress } from '../api/video';
import type { LessonDetail } from '../model/lesson';
import {
  HEARTBEAT_MS,
  changedSince,
  heartbeatBody,
  startWatch,
  tick,
  type WatchState,
} from '../model/watch';

interface Subscription {
  remove: () => void;
}

/** The part of expo-video's VideoPlayer the heartbeat reads. */
export interface HeartbeatPlayer {
  currentTime: number;
  playing: boolean;
  addListener(event: 'timeUpdate', fn: (e: { currentTime: number }) => void): Subscription;
  addListener(event: 'playingChange', fn: (e: { isPlaying: boolean }) => void): Subscription;
}

export interface HeartbeatOptions {
  lessonId: string;
  durationS: number | null;
  /** Off until the video has a source. */
  enabled: boolean;
  /**
   * Where the kid is in the video; the player's own time when left out. Null while that is not
   * known (the video failed before it was ready): nothing is saved then, so that no saved position
   * is reset.
   */
  positionOf?: () => number | null;
  /** For tests. */
  save?: (body: SaveProgressRequest) => Promise<SaveProgressResponse>;
}

/**
 * Puts a save's answer into the lesson. The outline (4 progress reads and a settings read) is read
 * again at once only when the save completed the lesson: a completion changes its row, the
 * section counts and may unlock a unit test (docs/adr/0070). Other saves move only the watched
 * share and the resume point of a lesson not completed, which the outline reads once when the
 * lesson closes; a completed lesson's row shows neither.
 */
function useApplySaved(lessonId: string) {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  const refreshOutline = () =>
    void queryClient.invalidateQueries({ queryKey: learnKeys.outline(kidId) });
  /** Applies the answer; true while the outline is behind it (a lesson not completed yet). */
  const apply = (answer: SaveProgressResponse): boolean => {
    const key = learnKeys.lesson(kidId, lessonId);
    const before = queryClient.getQueryData<LessonDetail>(key);
    queryClient.setQueryData<LessonDetail>(key, (d) =>
      d
        ? {
            ...d,
            watchedS: answer.watched_s,
            watchedPct: answer.watched_pct,
            lastPositionS: answer.last_position_s,
            completedAt: answer.completed_at,
          }
        : d,
    );
    if (before && !before.completedAt && answer.completed_at) haptics.success();
    if (answer.completed_at !== null && !before?.completedAt) refreshOutline();
    return answer.completed_at === null;
  };
  return { apply, refreshOutline };
}

/** Saves now, if anything changed; does nothing while the heartbeat is off. */
export type Flush = () => void;

export function useHeartbeat(player: HeartbeatPlayer, options: HeartbeatOptions): Flush {
  const { lessonId, durationS, enabled, positionOf, save = saveProgress } = options;
  const { apply, refreshOutline } = useApplySaved(lessonId);
  const kidId = useCurrentUserId();
  const watch = useRef<WatchState>(startWatch());
  // The last body the server took, and the one on its way (not sent again while it travels).
  const lastSaved = useRef<SaveProgressRequest | null>(null);
  const inFlight = useRef<SaveProgressRequest | null>(null);
  const sending = useRef<Promise<void> | null>(null);
  const flushNow = useRef<Flush | null>(null);
  // A save the server took whose progress the outline does not show yet.
  const outlineBehind = useRef(false);
  const latest = useRef({ apply, refreshOutline, save, durationS, positionOf });
  useEffect(() => {
    latest.current = { apply, refreshOutline, save, durationS, positionOf };
  });

  useEffect(() => {
    if (!enabled || !kidId) return;
    const kid = kidId;
    pendingProgress(kid)
      .then((items) => {
        const kept = items.find((i) => i.lesson_id === lessonId);
        if (kept)
          watch.current = {
            ...watch.current,
            ranges: mergeRanges([...watch.current.ranges, ...kept.ranges]),
          };
      })
      .catch(() => undefined);
    const flush = (): Promise<void> | undefined => {
      const { positionOf: known, durationS: length } = latest.current;
      const position = known ? known() : player.currentTime;
      if (position === null) return;
      const body = heartbeatBody(lessonId, watch.current, position, length);
      if (!changedSince(lastSaved.current, body)) return;
      if (inFlight.current && !changedSince(inFlight.current, body)) return;
      // Kept first: the kept list runs its changes in order, so the forget below comes after.
      void keepProgress(kid, body).catch(() => undefined);
      // After a sign-out, or with another person signed in, the body waits for this kid.
      if (currentUserId() !== kid) return;
      inFlight.current = body;
      const sent = latest.current
        .save(body)
        .then((answer) => {
          lastSaved.current = body;
          outlineBehind.current = latest.current.apply(answer);
          void forgetProgress(kid, body).catch(() => undefined);
        })
        .catch((error: unknown) => {
          void settleFailedSave(kid, body, error).catch(() => undefined);
        })
        .finally(() => {
          if (inFlight.current === body) inFlight.current = null;
        });
      sending.current = sent;
      return sent;
    };
    flushNow.current = flush;

    let timer: ReturnType<typeof setInterval> | null = null;
    const stopTimer = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const startTimer = () => {
      stopTimer();
      timer = setInterval(() => void flush(), HEARTBEAT_MS);
    };

    const subs = [
      player.addListener('timeUpdate', (e) => {
        watch.current = tick(watch.current, e.currentTime, Date.now(), player.playing);
      }),
      player.addListener('playingChange', (e) => {
        watch.current = tick(watch.current, player.currentTime, Date.now(), false);
        if (e.isPlaying) startTimer();
        else {
          stopTimer();
          void flush();
        }
      }),
      AppState.addEventListener('change', (state) => {
        if (state !== 'active') void flush();
      }),
    ];
    if (player.playing) startTimer();
    return () => {
      stopTimer();
      subs.forEach((s) => s.remove());
      flushNow.current = null;
      // The outline is read once when the lesson closes, after its last save, if it is behind.
      void (flush() ?? sending.current ?? Promise.resolve()).then(() => {
        if (!outlineBehind.current) return;
        outlineBehind.current = false;
        latest.current.refreshOutline();
      });
    };
  }, [enabled, kidId, lessonId, player]);

  return useCallback(() => void flushNow.current?.(), []);
}
