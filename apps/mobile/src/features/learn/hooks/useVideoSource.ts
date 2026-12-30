// The stream in the player: loads each token's stream as it arrives (the first resumes at the saved
// position and starts by itself, a renewed one carries on), and tells when it cannot be played. Retry asks for a fresh
// token and goes on from where the kid was. While a failed video waits for that, the player's own
// time may say 0; `position` keeps the real place, so that the saved one is never reset.
import { AppError } from '@ig-skool/shared';
import type { VideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { planSource, type SourcePlan } from '../model/playback';

export interface Resume {
  lastPositionS: number;
  durationS: number | null;
}

/** The part of the token query the source reads. */
interface Playback {
  data: { stream_url: string } | undefined;
  /** When the token arrived: each arrival is loaded, also one with the same address. */
  dataUpdatedAt: number;
  refetch: () => Promise<{ isError: boolean }>;
}

export interface VideoSource {
  /** The player was given a stream. */
  loaded: boolean;
  /** The stream did not load, or stopped midway; null once a fresh one is on its way. */
  failure: AppError | null;
  retry: () => void;
  /** Where the kid is; null when the video failed before it was ever ready. */
  position: () => number | null;
  /** A stream still on its way does not start by itself: the kid has gone elsewhere. */
  stayPaused: () => void;
}

export function useVideoSource(
  player: VideoPlayer,
  playback: Playback,
  resume: Resume,
): VideoSource {
  const { data, dataUpdatedAt, refetch } = playback;
  const url = data?.stream_url;
  const pending = useRef<SourcePlan | null>(null);
  const everReady = useRef(false);
  /** The place kept from a failure until a stream is ready again. */
  const held = useRef<{ at: number | null } | null>(null);
  const started = useRef(false);
  const retried = useRef(false);
  /** Opening the lesson starts the video; leaving before it was ready calls that off. */
  const autoplay = useRef(true);
  const [failed, setFailed] = useState<{ load: number; error: AppError } | null>(null);

  const fail = useCallback(
    (load: number) => {
      const at = pending.current?.seekTo ?? player.currentTime;
      held.current ??= { at: everReady.current ? at : null };
      // Most often the connection was lost; the player's own words are neither shown nor logged.
      setFailed({ load, error: new AppError('network') });
    },
    [player],
  );

  useEffect(() => {
    const status = player.addListener('statusChange', ({ status: now }) => {
      if (now === 'error') return fail(dataUpdatedAt);
      if (now !== 'readyToPlay') return;
      setFailed(null);
      const plan = pending.current;
      if (!plan) return;
      pending.current = null;
      if (plan.seekTo > 0) player.currentTime = plan.seekTo;
      everReady.current = true;
      held.current = null;
      // Ready only after the phone was put away: no sound from a pocket.
      if (plan.play && AppState.currentState !== 'background') player.play();
    });
    const playing = player.addListener('playingChange', ({ isPlaying }) => {
      if (isPlaying) started.current = true;
    });
    return () => {
      status.remove();
      playing.remove();
    };
  }, [player, dataUpdatedAt, fail]);

  useEffect(() => {
    if (!url) return;
    pending.current = planSource({
      first: !everReady.current,
      autoplay: autoplay.current,
      lastPositionS: resume.lastPositionS,
      durationS: resume.durationS,
      currentTime: held.current?.at ?? player.currentTime,
      // Whoever presses Retry on a video that had started wants it to go on.
      playing: player.playing || (retried.current && started.current),
    });
    retried.current = false;
    let current = true;
    player.replaceAsync({ uri: url, contentType: 'hls' }).catch(() => {
      if (current) fail(dataUpdatedAt);
    });
    return () => {
      current = false;
    };
  }, [player, url, dataUpdatedAt, resume, fail]);

  const retry = () => {
    retried.current = true;
    autoplay.current = true;
    void refetch().then(({ isError }) => {
      if (isError) retried.current = false;
    });
  };

  return {
    loaded: url !== undefined,
    // A failure belongs to one load: the next token takes its message away.
    failure: failed?.load === dataUpdatedAt ? failed.error : null,
    retry,
    position: () => (held.current ? held.current.at : player.currentTime),
    stayPaused: () => {
      autoplay.current = false;
      if (pending.current) pending.current.play = false;
    },
  };
}
