// Whether the lesson video is playing, and whether it has started and not reached its end: the
// mini player shows for a video that plays or is paused mid-way (docs/adr/0073).
import { useEffect, useState } from 'react';
import type { VideoPlayer } from 'expo-video';

export function useVideoActivity(player: VideoPlayer) {
  const [playing, setPlaying] = useState(player.playing);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const change = player.addListener('playingChange', ({ isPlaying }) => {
      setPlaying(isPlaying);
      if (isPlaying) setStarted(true);
    });
    const end = player.addListener('playToEnd', () => setStarted(false));
    return () => {
      change.remove();
      end.remove();
    };
  }, [player]);
  return { playing, started };
}
