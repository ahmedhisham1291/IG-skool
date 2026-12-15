// The lesson page when the mini player is on (docs/adr/0073): the content scrolls with an ink
// space at its top, and the video with its toolbar floats over that space, following the scroll
// on the native thread. In mini mode the same container, with the same view inside, becomes a
// small window, by default in the bottom right corner, that the kid can move and resize (W130):
// only its animated place and width change. A hairline, radius by size and the one elevation for
// floating layers (docs/DESIGN.md). The view is never moved to another parent, so it is never
// remounted and the video does not restart.
// Two views, one driver each: the outer one follows the scroll on the native driver and keeps
// that transform for good (on iOS React never sets a transform again once the native driver has
// set it), switched off by a factor while the window shows; the inner one is the window, with its
// place, width and fade on the JavaScript driver (docs/adr/0073, W132).
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, elevation, layout, motion, radius } from '@/ui';
import type { FloatingTop } from '../hooks/useMiniPlayer';
import { followFactor, miniContentPad } from '../model/miniPlayer';

export interface FloatingBodyProps {
  floating: FloatingTop;
  top: ReactNode;
  children: ReactNode;
  /** Room under the content for the safe area. */
  bottomPad: number;
  contentStyle: object;
  /** The pinned row's index among the children; the room for the video comes first. */
  pinnedAt: number | null;
}

export function FloatingBody({
  floating,
  top,
  children,
  bottomPad,
  contentStyle,
  pinnedAt,
}: FloatingBodyProps) {
  const { scrollY, scrollRef, onScroll, topHeight, onTopHeight, mini, motion: place } = floating;
  const [factor] = useState(() => new Animated.Value(followFactor(false)));
  const [follow] = useState(() => Animated.multiply(scrollY, factor));
  const [opacity] = useState(() => new Animated.Value(1));
  const shown = mini !== null;

  useLayoutEffect(() => {
    factor.setValue(followFactor(shown));
  }, [shown, factor]);

  useEffect(() => {
    if (!shown) {
      opacity.setValue(1);
      return;
    }
    opacity.setValue(0);
    // On the JavaScript driver like the window's place and width: one style, one driver.
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion.press,
      useNativeDriver: false,
    }).start();
  }, [shown, opacity]);

  return (
    <View
      style={styles.area}
      onLayout={(e) => floating.onArea(e.nativeEvent.layout)}
      testID="lesson-area"
    >
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={16}
        stickyHeaderIndices={pinnedAt === null ? undefined : [pinnedAt + 1]}
        style={styles.flex}
        contentContainerStyle={[
          contentStyle,
          { paddingBottom: bottomPad + (mini ? miniContentPad(mini) : 0) },
        ]}
        testID="lesson-scroll"
      >
        <View style={[styles.room, { height: topHeight }]} />
        {children}
      </Animated.ScrollView>
      <Animated.View
        style={[styles.follower, { transform: [{ translateY: follow }] }]}
        pointerEvents="box-none"
        collapsable={false}
        testID="lesson-follower"
      >
        <Animated.View
          style={
            mini
              ? [
                  styles.mini,
                  {
                    width: place.width,
                    opacity,
                    transform: [{ translateX: place.left }, { translateY: place.top }],
                  },
                ]
              : styles.inline
          }
          onLayout={mini ? undefined : (e) => onTopHeight(e.nativeEvent.layout.height)}
          collapsable={false}
          testID={mini ? 'mini-player' : 'lesson-top'}
        >
          <View style={mini ? styles.clip : styles.open} collapsable={false}>
            {top}
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, overflow: 'hidden' },
  flex: { flex: 1 },
  room: { backgroundColor: colors.ink },
  // Covers the area and lets touches through to the page, except on the video or the window.
  follower: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  inline: { backgroundColor: colors.ink },
  mini: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.inkDeep,
    ...elevation,
  },
  open: {},
  clip: { borderRadius: radius.control, overflow: 'hidden' },
});
