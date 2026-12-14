// The state the full-screen controls draw: playing or paused, where the video is, and whether
// the controls show. A tap anywhere on the video shows them; while the video plays they hide
// again after a few seconds, paused they stay. The end of the video leaves full screen, so a kid
// is never left on a still last frame (docs/adr/0069).
import type { VideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CONTROLS_HIDE_MS, SKIP_S, hidesSoon, skipTo } from '../model/fullscreen';

export interface FullScreenPlayer {
  playing: boolean;
  time: number;
  duration: number;
  shown: boolean;
  /** A tap on the video: shows the controls, or hides them when they show. */
  toggle: () => void;
  playPause: () => void;
  skip: (direction: 1 | -1) => void;
}

// expo-video is driven by setting properties on the player object.
function seek(player: VideoPlayer, seconds: number) {
  player.currentTime = seconds;
}

export function useFullScreenPlayer(player: VideoPlayer, onEnd: () => void): FullScreenPlayer {
  const [playing, setPlaying] = useState(() => player.playing);
  const [time, setTime] = useState(() => player.currentTime);
  const [shown, setShown] = useState(true);
  // Any touch restarts the hide timer.
  const [touched, setTouched] = useState(0);
  const ended = useRef(onEnd);
  useEffect(() => {
    ended.current = onEnd;
  });

  useEffect(() => {
    const subs = [
      player.addListener('playingChange', (e) => setPlaying(e.isPlaying)),
      player.addListener('timeUpdate', (e) => setTime(e.currentTime)),
      player.addListener('playToEnd', () => ended.current()),
    ];
    return () => subs.forEach((s) => s.remove());
  }, [player]);

  useEffect(() => {
    if (!hidesSoon(shown, playing)) return;
    const timer = setTimeout(() => setShown(false), CONTROLS_HIDE_MS);
    return () => clearTimeout(timer);
  }, [shown, playing, touched]);

  const touch = useCallback(() => setTouched((n) => n + 1), []);
  const toggle = useCallback(() => {
    setShown((s) => !s);
    touch();
  }, [touch]);
  const playPause = useCallback(() => {
    if (player.playing) player.pause();
    else player.play();
    touch();
  }, [player, touch]);
  const skip = useCallback(
    (direction: 1 | -1) => {
      const next = skipTo(player.currentTime, direction * SKIP_S, player.duration);
      seek(player, next);
      setTime(next);
      touch();
    },
    [player, touch],
  );

  return { playing, time, duration: player.duration, shown, toggle, playPause, skip };
}
