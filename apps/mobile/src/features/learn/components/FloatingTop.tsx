// The lesson page when the mini player is on (docs/adr/0073): the content scrolls with an ink
// space at its top, and the video with its toolbar floats over that space, following the scroll
// on the native thread. In mini mode the same container, with the same view inside, becomes a
// small window, by default in the bottom right corner, that the kid can move and resize (W130):
// only its animated place and width change. A hairline, radius by size and the one elevation for
// floating layers (docs/DESIGN.md). The view is never moved to another parent, so it is never
// remounted and the video does not restart.
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, elevation, layout, motion, radius } from '@/ui';
import type { FloatingTop } from '../hooks/useMiniPlayer';
import { miniContentPad } from '../model/miniPlayer';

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
  const [follow] = useState(() => Animated.multiply(scrollY, -1));
  const [opacity] = useState(() => new Animated.Value(1));
  const shown = mini !== null;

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
            : [styles.inline, { transform: [{ translateY: follow }] }]
        }
        onLayout={mini ? undefined : (e) => onTopHeight(e.nativeEvent.layout.height)}
        testID={mini ? 'mini-player' : 'lesson-top'}
      >
        <View style={mini ? styles.clip : styles.open}>{top}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, overflow: 'hidden' },
  flex: { flex: 1 },
  room: { backgroundColor: colors.ink },
  inline: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.ink },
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
