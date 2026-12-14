// The mini player in the development gallery (docs/adr/0073): the lesson page scrolled down its
// notes, the row of lesson parts pinned at the top, and the video in the bottom right corner, once over a light frame of the video and
// once over a dark one. The username keeps clear of the two controls.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { Text, colors, layout, palette, space, type GalleryEntry } from '@/ui';
import { MiniControls } from '../components/MiniControls';
import { VideoFrame } from '../components/VideoFrame';
import { Watermark } from '../components/Watermark';
import { miniControlBoxes, miniFrame } from '../model/miniPlayer';
import { findLesson } from '../model/outline';
import { sampleId, sampleLesson, sampleOutline } from '../model/samples';
import { LessonView } from './LessonScreen';

const g = 'Learn';
const noop = () => undefined;
/** The gallery's window: 390 by 844, its safe area drawn by the page around it. */
const FRAME = miniFrame({ width: 390, height: 844 }, { top: 0, right: 0, bottom: 0, left: 0 });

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

function MiniStill({ ground }: { ground: string }) {
  return (
    <VideoFrame>
      <View style={[styles.picture, { backgroundColor: ground }]}>
        <View style={styles.rule} />
        <Text variant="label" tone={ground === palette.paper ? 'text' : 'onInk'}>
          Area of a circle
        </Text>
        <View style={styles.rule} />
      </View>
      <MiniControls playing onToggle={noop} onExpand={noop} onClose={noop} />
      <Watermark text="omar.k" corner="topLeft" moving={false} avoid={miniControlBoxes(FRAME)} />
    </VideoFrame>
  );
}

function Page({ ground }: { ground: string }) {
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const [scrollY] = useState(() => new Animated.Value(SCROLLED));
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
      video={<MiniStill ground={ground} />}
      tab="notes"
      onTab={noop}
      onBack={noop}
      onRetry={noop}
      onStartQuiz={noop}
      onStartExam={noop}
      floating={{
        scrollY,
        scrollRef,
        onScroll: noop,
        topHeight: 0,
        onTopHeight: noop,
        mini: FRAME,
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
