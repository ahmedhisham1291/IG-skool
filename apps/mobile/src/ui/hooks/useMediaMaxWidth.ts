import { useWindowDimensions } from 'react-native';
import { layout } from '../theme';

/** The share of the window's height a 16:9 video may take, so the lesson stays in view. */
const MEDIA_HEIGHT_SHARE = 0.5;

/**
 * The widest a 16:9 picture may be in a window of this size: the full width on a phone held
 * upright, and on a tablet or a wide window at most `layout.maxMediaWidth` and at most half the
 * window's height, so that the notes below still show (docs/adr/0106).
 */
export function mediaMaxWidth(window: { width: number; height: number }): number {
  const byHeight = window.height * MEDIA_HEIGHT_SHARE * (16 / 9);
  return Math.floor(Math.min(window.width, layout.maxMediaWidth, byHeight));
}

/** `mediaMaxWidth` for the current window; follows rotation and split screen. */
export function useMediaMaxWidth(): number {
  const { width, height } = useWindowDimensions();
  return mediaMaxWidth({ width, height });
}
