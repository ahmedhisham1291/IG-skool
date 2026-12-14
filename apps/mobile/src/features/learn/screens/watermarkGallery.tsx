// The username over the lesson video in the development gallery: over a light lesson frame (the
// lesson videos are drawn on paper), over the dark frame the player shows before playback, and
// on the full-screen landscape stage with the longest username, where the picture leaves bars.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, colors, layout, space, type GalleryEntry } from '@/ui';
import { VideoFrame, VideoStill } from '../components/VideoFrame';
import { Watermark } from '../components/Watermark';
import { pictureBox } from '../model/playback';

const g = 'Learn';
const NAME = 'omar.k';
/** The longest username the schema allows: 30 characters. */
const LONG_NAME = 'abdelrahman.mostafa_elsayed.07';
/** Spots that reach the left, the right and the lowest point of the path. */
const STEPS = [0, 3, 4] as const;
/** A phone held sideways: 852 by 393, drawn smaller. */
const STAGE = { width: 342, height: (342 * 393) / 852 };

/** A frame of a lesson video: paper, a heading in ink, a fine construction line. */
function LessonPicture() {
  return (
    <View style={styles.paper}>
      <Text variant="heading">Area of a circle</Text>
      <View style={styles.rule} />
      <Text variant="body">A = πr²</Text>
    </View>
  );
}

function Column({ children }: { children: ReactNode }) {
  return <View style={styles.column}>{children}</View>;
}

function light() {
  return (
    <Column>
      {STEPS.map((step) => (
        <VideoFrame key={step}>
          <LessonPicture />
          <Watermark text={NAME} step={step} moving={false} />
        </VideoFrame>
      ))}
    </Column>
  );
}

function dark() {
  return (
    <Column>
      <VideoFrame>
        <VideoStill watermark={NAME} />
      </VideoFrame>
      {STEPS.slice(1).map((step) => (
        <VideoFrame key={step}>
          <Watermark text={NAME} step={step} moving={false} />
        </VideoFrame>
      ))}
    </Column>
  );
}

function fullScreen() {
  const picture = pictureBox(STAGE);
  return (
    <Column>
      {STEPS.map((step) => (
        <View key={step} style={styles.stage}>
          <View style={[styles.picture, picture]}>
            <LessonPicture />
          </View>
          <Watermark text={LONG_NAME} step={step} moving={false} />
        </View>
      ))}
    </Column>
  );
}

export const watermarkGallery: GalleryEntry[] = [
  {
    id: 'video-watermark-light',
    title: 'Video, username over a light frame',
    group: g,
    render: light,
  },
  {
    id: 'video-watermark-dark',
    title: 'Video, username over a dark frame',
    group: g,
    render: dark,
  },
  {
    id: 'video-watermark-full-screen',
    title: 'Video, full screen with a long username',
    group: g,
    render: fullScreen,
  },
];

const styles = StyleSheet.create({
  column: { gap: layout.itemGap },
  paper: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.paper,
    padding: space(6),
    gap: space(3),
  },
  rule: { height: layout.hairline, backgroundColor: colors.line },
  stage: {
    width: STAGE.width,
    height: STAGE.height,
    alignSelf: 'center',
    backgroundColor: colors.inkDeep,
  },
  picture: { position: 'absolute', overflow: 'hidden' },
});
