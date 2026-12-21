// The mini player in the development gallery (docs/adr/0073, W130): the lesson page scrolled down
// its notes, the row of lesson parts pinned at the top, and the video in the bottom right corner,
// once over a light frame of the video and once over a dark one; then made large, and moved to
// the top left below the pinned row. The username keeps clear of the controls and the handle.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { Text, colors, layout, palette, space, type GalleryEntry } from '@/ui';
import { MiniControls } from '../components/MiniControls';
import { VideoFrame } from '../components/VideoFrame';
import { Watermark } from '../components/Watermark';
import type { MiniTouch } from '../hooks/useMiniWindow';
import {
  defaultPlacement,
  miniBounds,
  miniLimits,
  placeFrame,
  sizePercent,
  type MiniPlacement,
} from '../model/miniPlace';
import { miniControlBoxes, type MiniFrame } from '../model/miniPlayer';
import { findLesson } from '../model/outline';
import { sampleId, sampleLesson, sampleOutline } from '../model/samples';
import { LessonView } from './LessonScreen';

const g = 'Learn';
const noop = () => undefined;
/** The gallery's window is 390 by 844, its safe area drawn by the page around it: the content
 * area under the header is about 390 by 792, and the pinned row about 68 points tall. */
const AREA = { width: 390, height: 792 };
const BOUNDS = miniBounds(AREA, { top: 0, right: 0, bottom: 0, left: 0 }, 68);
const SMALL = defaultPlacement(AREA);
const LARGE: MiniPlacement = { width: miniLimits(BOUNDS).max, x: 1, y: 1 };
const TOP_LEFT: MiniPlacement = { ...SMALL, x: 0, y: 0 };

function stillTouch(frame: MiniFrame): MiniTouch {
  return {
    surface: {},
    handle: {},
    act: noop,
    sizePercent: sizePercent(frame.width, miniLimits(BOUNDS)),
  };
}

/** Far enough down that the row of lesson parts is pinned and the notes pass under it. */
const SCROLLED = 360;
const notes = [
  sampleLesson.notesMd,
  'To find a missing value in a proportion, first find the value of one part.',
  'If 4 pens cost 6 pounds, one pen costs $6 \\div 4 = 1.5$ pounds, so 7 pens cost 10.50 pounds.',
  'Check an answer by asking whether it is sensible: more pens should cost more.',
  'In inverse proportion one quantity goes up as the other goes down, so $y = k / x$.',
  'If 3 workers take 8 days, 6 workers take $3 \\times 8 \\div 6 = 4$ days.',
  'Write the ratio in its simplest form before you share: divide both parts by their highest common factor.',
].join('\n\n');

function MiniStill({ ground, frame }: { ground: string; frame: MiniFrame }) {
  return (
    <VideoFrame>
      <View style={[styles.picture, { backgroundColor: ground }]}>
        <View style={styles.rule} />
        <Text variant="label" tone={ground === palette.paper ? 'text' : 'onInk'}>
          Area of a circle
        </Text>
        <View style={styles.rule} />
      </View>
      <MiniControls playing onToggle={noop} onClose={noop} touch={stillTouch(frame)} />
      <Watermark text="omar.k" corner="topLeft" moving={false} avoid={miniControlBoxes} />
    </VideoFrame>
  );
}

function Page({ ground, placement = SMALL }: { ground: string; placement?: MiniPlacement }) {
  const frame = placeFrame(placement, BOUNDS);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const [scrollY] = useState(() => new Animated.Value(SCROLLED));
  const [motion] = useState(() => ({
    left: new Animated.Value(frame.left),
    top: new Animated.Value(frame.top),
    width: new Animated.Value(frame.width),
  }));
  useEffect(() => {
    const timer = setTimeout(
      () => scrollRef.current?.scrollTo({ y: SCROLLED, animated: false }),
      50,
    );
    return () => clearTimeout(timer);
  }, []);
  return (
    <LessonView
      state={{ status: 'ready', data: { ...sampleLesson, notesMd: notes } }}
      stats={findLesson(sampleOutline(), sampleId(103))?.lesson ?? null}
      context="Number"
      video={<MiniStill ground={ground} frame={frame} />}
      tab="notes"
      onTab={noop}
      onBack={noop}
      onRetry={noop}
      onStartQuiz={noop}
      freshQuiz={false}
      onOpenLesson={noop}
      floating={{
        scrollY,
        scrollRef,
        onScroll: noop,
        topHeight: 0,
        onTopHeight: noop,
        mini: frame,
        motion,
        onArea: noop,
        onPinnedHeight: noop,
      }}
    />
  );
}

export const miniPlayerGallery: GalleryEntry[] = [
  {
    id: 'lesson-mini-player-light',
    title: 'Lesson, mini player scrolled down the notes, light video frame',
    group: g,
    render: () => <Page ground={palette.paper} />,
  },
  {
    id: 'lesson-mini-player-dark',
    title: 'Lesson, mini player scrolled down the notes, dark video frame',
    group: g,
    render: () => <Page ground={palette.inkDeep} />,
  },
  {
    id: 'lesson-mini-player-large-light',
    title: 'Lesson, mini player made large, light video frame',
    group: g,
    render: () => <Page ground={palette.paper} placement={LARGE} />,
  },
  {
    id: 'lesson-mini-player-large-dark',
    title: 'Lesson, mini player made large, dark video frame',
    group: g,
    render: () => <Page ground={palette.inkDeep} placement={LARGE} />,
  },
  {
    id: 'lesson-mini-player-top-left-light',
    title: 'Lesson, mini player moved to the top left, light video frame',
    group: g,
    render: () => <Page ground={palette.paper} placement={TOP_LEFT} />,
  },
  {
    id: 'lesson-mini-player-top-left-dark',
    title: 'Lesson, mini player moved to the top left, dark video frame',
    group: g,
    render: () => <Page ground={palette.inkDeep} placement={TOP_LEFT} />,
  },
];

const styles = StyleSheet.create({
  picture: {
    ...StyleSheet.absoluteFill,
    paddingHorizontal: space(6),
    justifyContent: 'center',
    gap: space(2),
  },
  rule: { height: layout.hairline, backgroundColor: colors.line },
});
