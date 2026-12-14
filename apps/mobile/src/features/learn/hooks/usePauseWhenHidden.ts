// expo-video keeps a player going when its view leaves the window, so the lesson pauses it
// itself: when the lesson screen loses focus (a quiz or an exam opens over it) and when the error
// frame replaces the video. The progress is saved at once; the video does not start again by
// itself when the screen comes back.
import { useEffect, useRef } from 'react';

export interface PausablePlayer {
  pause: () => void;
}

export function usePauseWhenHidden(player: PausablePlayer, hidden: boolean, onHide: () => void) {
  const latest = useRef(onHide);
  useEffect(() => {
    latest.current = onHide;
  });
  useEffect(() => {
    if (!hidden) return;
    player.pause();
    latest.current();
  }, [hidden, player]);
}
