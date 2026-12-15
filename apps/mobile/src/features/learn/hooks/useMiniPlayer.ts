// The lesson screen's mini player (docs/adr/0073). The video and its toolbar float over the
// scrolling content and follow it on the native thread; once the kid scrolls them out of view
// while the video plays or is paused mid-way, the same view shrinks into a 16:9 window in the
// bottom right corner, where the kid can move it and change its size (W130, `useMiniWindow`).
// Nothing is remounted: only the style of the view's container changes.
// Leaving the screen (a quiz, an exam, another lesson, sign-out) or the app going to the
// background closes the window; it comes back only after the video was in view again.
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Animated,
  AppState,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { miniBounds } from '../model/miniPlace';
import { miniShows, nextTopHidden, type MiniFrame } from '../model/miniPlayer';
import type { Size } from '../model/playback';
import { useMiniWindow, type MiniMotion, type MiniTouch } from './useMiniWindow';

/** What the lesson layout needs to let the top float. */
export interface FloatingTop {
  scrollY: Animated.Value;
  scrollRef: RefObject<ScrollViewInstance | null>;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /** The top's height in the page, measured; the page keeps that much room for it. */
  topHeight: number;
  onTopHeight: (height: number) => void;
  /** The mini window, or null while the top sits in the page. */
  mini: MiniFrame | null;
  /** The window's animated place and width, which the kid's finger moves. */
  motion: MiniMotion;
  /** The content area's size, measured: the window stays inside it. */
  onArea: (size: Size) => void;
  /** The pinned row's height: the window stays below it. */
  onPinnedHeight: (height: number) => void;
}

/** What the player needs in mini mode. */
export interface MiniVideo {
  mini: MiniFrame | null;
  onActiveChange: (active: boolean) => void;
  onCloseMini: () => void;
  /** Tap, drag, pinch, the resize handle and the screen reader's actions. */
  touch: MiniTouch;
}

/** Heights closer than this are the same: a re-measure must not set state again. */
const SAME = 0.5;

/** Follows the scroll: the offset goes to `scrollY` on the native thread, and JavaScript hears
 * only when the top leaves or comes back into view. */
function scrollWatcher(scrollY: Animated.Value, onHidden: (hidden: boolean) => void) {
  const track = { hidden: false, height: 0 };
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
    useNativeDriver: true,
    listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = nextTopHidden(track.hidden, event.nativeEvent.contentOffset.y, track.height);
      if (next === track.hidden) return;
      track.hidden = next;
      onHidden(next);
    },
  });
  return {
    onScroll,
    isHidden: () => track.hidden,
    /** Whether the height changed. */
    setHeight: (height: number) => {
      if (Math.abs(height - track.height) < SAME) return false;
      track.height = height;
      return true;
    },
  };
}

export function useMiniPlayer(enabled: boolean): { layout: FloatingTop; video: MiniVideo } {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const focused = useIsFocused();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const [scrollY] = useState(() => new Animated.Value(0));
  const [topHeight, setTopHeight] = useState(0);
  const [topHidden, setTopHidden] = useState(false);
  const [active, setActive] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [watch] = useState(() =>
    scrollWatcher(scrollY, (hidden) => {
      setTopHidden(hidden);
      // Back in view: the next time it scrolls away it may float again.
      if (!hidden) setDismissed(false);
    }),
  );

  // A video out of view stays closed when the kid comes back from another screen or the app.
  const [wasFocused, setWasFocused] = useState(focused);
  if (focused !== wasFocused) {
    setWasFocused(focused);
    if (!focused && topHidden) setDismissed(true);
  }
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' && watch.isHidden()) setDismissed(true);
    });
    return () => sub.remove();
  }, [watch]);

  const [area, setArea] = useState<Size | null>(null);
  const [pinnedHeight, setPinnedHeight] = useState(0);
  const room = area ?? { width, height };
  const onExpand = () => scrollRef.current?.scrollTo({ y: 0, animated: true });
  const place = useMiniWindow(miniBounds(room, insets, pinnedHeight), room, onExpand);
  const mini = miniShows({ enabled, topHidden, active, dismissed }) ? place.frame : null;
  const onArea = (next: Size) => {
    if (
      area &&
      Math.abs(area.width - next.width) < SAME &&
      Math.abs(area.height - next.height) < SAME
    )
      return;
    setArea(next);
  };
  const onPinnedHeight = (next: number) => {
    if (Math.abs(next - pinnedHeight) >= SAME) setPinnedHeight(next);
  };
  const onTopHeight = (next: number) => {
    if (watch.setHeight(next)) setTopHeight(next);
  };
  const onCloseMini = () => setDismissed(true);

  return {
    layout: {
      scrollY,
      scrollRef,
      onScroll: watch.onScroll,
      topHeight,
      onTopHeight,
      mini,
      motion: place.motion,
      onArea,
      onPinnedHeight,
    },
    video: { mini, onActiveChange: setActive, onCloseMini, touch: place.touch },
  };
}
