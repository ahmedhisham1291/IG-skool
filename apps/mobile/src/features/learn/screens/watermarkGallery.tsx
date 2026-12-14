// The username over the lesson video in the development gallery: small, regular, faint grey, in
// a corner of the picture. Each frame shows one corner over the colours a lesson can put under
// it (paper, the dark frame, sky, brass) and names the contrast, worked out from the tokens.
// Also the full-screen stage with the longest username, where the picture leaves bars.
import { WATERMARK_CAPTION_BAND, type WatermarkCorner } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, colors, layout, palette, space, type GalleryEntry } from '@/ui';
import { PlayMark, VideoFrame } from '../components/VideoFrame';
import { FullScreenStage } from '../components/FullScreenVideo';
import { Watermark } from '../components/Watermark';
import { pictureBox } from '../model/playback';
import { contrastOver } from '../model/contrast';

const g = 'Learn';
const NAME = 'omar.k';
/** The longest username the schema allows: 30 characters. */
const LONG_NAME = 'abdelrahman.mostafa_elsayed.07';
/** A phone held sideways: 852 by 393, drawn smaller. */
const STAGE = { width: 342, height: (342 * 393) / 852 };
const UNDER = {
  paper: palette.paper,
  dark: palette.inkDeep,
  sky: palette.sky,
  brass: palette.brass,
} as const;
type Under = keyof typeof UNDER;

/** A frame of a lesson video: a heading in ink, a fine line, and the caption band. */
function LessonPicture({ ground }: { ground: string }) {
  return (
    <View style={[styles.picture, { backgroundColor: ground }]}>
      <Text variant="heading">Area of a circle</Text>
      <View style={styles.rule} />
      <View style={styles.band}>
        <Text variant="caption">The area is pi times the radius squared.</Text>
      </View>
    </View>
  );
}

function Framed({ under, corner }: { under: Under; corner: WatermarkCorner }) {
  const ratio = contrastOver(colors.watermark, UNDER[under]).toFixed(2);
  return (
    <View style={styles.item}>
      <VideoFrame>
        {under === 'dark' ? (
          <View style={styles.center}>
            <PlayMark />
          </View>
        ) : (
          <LessonPicture ground={UNDER[under]} />
        )}
        <Watermark text={NAME} corner={corner} moving={false} />
      </VideoFrame>
      <Text variant="caption" tone="textMuted" style={styles.caption}>
        {`Over ${under} ${UNDER[under]}, ${corner}: ${ratio}:1`}
      </Text>
    </View>
  );
}

function Column({ children }: { children: ReactNode }) {
  return <View style={styles.column}>{children}</View>;
}

function lightAndDark() {
  return (
    <Column>
      <Framed under="paper" corner="bottomRight" />
      <Framed under="dark" corner="topLeft" />
    </Column>
  );
}

function colour() {
  return (
    <Column>
      <Framed under="sky" corner="topRight" />
      <Framed under="brass" corner="bottomLeft" />
    </Column>
  );
}

function fullScreen() {
  const picture = pictureBox(STAGE);
  const corners: WatermarkCorner[] = ['topLeft', 'topRight', 'bottomRight'];
  return (
    <Column>
      {corners.map((corner) => (
        <View key={corner} style={styles.stage}>
          <View style={[styles.window, picture]}>
            <LessonPicture ground={UNDER.paper} />
          </View>
          <Watermark text={LONG_NAME} corner={corner} moving={false} />
        </View>
      ))}
    </Column>
  );
}

/** Phone windows at half size, with their safe areas: held upright (the stage is turned) and
 * held sideways. The close button keeps inside the safe area in both, and shows over a light
 * frame (upright) and a dark one (sideways). */
const WINDOWS = [
  {
    window: { width: 196, height: 426 },
    insets: { top: 30, right: 0, bottom: 17, left: 0 },
    under: 'paper',
  },
  {
    window: { width: 342, height: 158 },
    insets: { top: 0, right: 30, bottom: 10, left: 30 },
    under: 'dark',
  },
] as const;

function closeButton() {
  return (
    <Column>
      {WINDOWS.map(({ window, insets, under }) => (
        <View key={window.width} style={[styles.window, styles.phone, window]}>
          <FullScreenStage
            window={window}
            insets={insets}
            watermark={NAME}
            moving={false}
            onClose={() => undefined}
            video={<LessonPicture ground={UNDER[under]} />}
          />
          <View pointerEvents="none" style={[styles.unsafe, { height: insets.top }]} />
        </View>
      ))}
    </Column>
  );
}

export const watermarkGallery: GalleryEntry[] = [
  {
    id: 'video-watermark-light',
    title: 'Video, username over paper and the dark frame',
    group: g,
    render: lightAndDark,
  },
  {
    id: 'video-watermark-colour',
    title: 'Video, username over sky and brass',
    group: g,
    render: colour,
  },
  {
    id: 'video-watermark-full-screen',
    title: 'Video, full screen with a long username',
    group: g,
    render: fullScreen,
  },
  {
    id: 'video-full-screen-close',
    title: 'Video, full screen close button upright on light, sideways on dark',
    group: g,
    render: closeButton,
  },
];

const styles = StyleSheet.create({
  column: { gap: layout.sectionGap },
  item: { gap: space(2) },
  caption: { paddingHorizontal: space(6) },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  picture: { ...StyleSheet.absoluteFill, padding: space(6), gap: space(3) },
  rule: { height: layout.hairline, backgroundColor: colors.line },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: `${WATERMARK_CAPTION_BAND * 100}%`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    width: STAGE.width,
    height: STAGE.height,
    alignSelf: 'center',
    backgroundColor: colors.inkDeep,
  },
  window: { position: 'absolute', overflow: 'hidden' },
  phone: { position: 'relative', alignSelf: 'center', backgroundColor: colors.inkDeep },
  /** The status bar's strip, drawn so the screenshot shows the button clear of it. */
  unsafe: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: colors.scrim },
});
