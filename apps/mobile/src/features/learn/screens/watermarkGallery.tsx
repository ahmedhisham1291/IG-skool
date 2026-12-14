// The username over the lesson video in the development gallery. The name is white blended by
// "difference", so it takes the opposite colour of what is under it; each frame names that
// colour and its contrast, worked out by the same model the component uses. Also: the dark
// still before playback, the full-screen stage with the longest username, and the fallback for
// platforms that cannot blend.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, colors, layout, palette, space, type GalleryEntry } from '@/ui';
import { PlayMark, VideoFrame } from '../components/VideoFrame';
import { Watermark } from '../components/Watermark';
import { pictureBox } from '../model/playback';
import { contrast, hexToRgb, invertedName, rgbToHex, type PictureTone } from '../model/watermark';

const g = 'Learn';
const NAME = 'omar.k';
/** The longest username the schema allows: 30 characters. */
const LONG_NAME = 'abdelrahman.mostafa_elsayed.07';
/** A phone held sideways: 852 by 393, drawn smaller. */
const STAGE = { width: 342, height: (342 * 393) / 852 };
/** Pictures a lesson video can put under the name; black is the player before the first frame. */
const UNDER = {
  white: palette.surface,
  paper: palette.paper,
  black: '#000000',
  ink: palette.ink,
  sky: palette.sky,
  brass: palette.brass,
} as const;
type Under = keyof typeof UNDER;

function measured(under: Under): string {
  const rgb = hexToRgb(UNDER[under]);
  const name = invertedName(rgb);
  const ring = contrast(hexToRgb(colors.ink), rgb);
  return `Over ${under} ${UNDER[under]}: name ${rgbToHex(name)}, ${contrast(name, rgb).toFixed(2)}:1, ink ring ${ring.toFixed(2)}:1`;
}

/** A frame of a lesson video on paper: a heading in ink, a fine construction line. */
function LessonPicture({ ground }: { ground: string }) {
  return (
    <View style={[styles.picture, { backgroundColor: ground }]}>
      <Text variant="heading">Area of a circle</Text>
      <View style={styles.rule} />
      <Text variant="body">A = πr²</Text>
    </View>
  );
}

function Solid({ under, step }: { under: Under; step: number }) {
  return (
    <View style={styles.item}>
      <VideoFrame>
        <View style={[styles.fill, { backgroundColor: UNDER[under] }]} />
        <Watermark text={NAME} step={step} moving={false} blend />
      </VideoFrame>
      <Text variant="caption" tone="textMuted" style={styles.caption}>
        {measured(under)}
      </Text>
    </View>
  );
}

function Column({ children }: { children: ReactNode }) {
  return <View style={styles.column}>{children}</View>;
}

function light() {
  return (
    <Column>
      <Solid under="white" step={0} />
      <View style={styles.item}>
        <VideoFrame>
          <LessonPicture ground={UNDER.paper} />
          <Watermark text={NAME} step={1} moving={false} blend />
        </VideoFrame>
        <Text variant="caption" tone="textMuted" style={styles.caption}>
          {measured('paper')}
        </Text>
      </View>
    </Column>
  );
}

function dark() {
  return (
    <Column>
      <Solid under="black" step={0} />
      <Solid under="ink" step={3} />
    </Column>
  );
}

function colour() {
  return (
    <Column>
      <Solid under="sky" step={0} />
      <Solid under="brass" step={3} />
    </Column>
  );
}

function fullScreen() {
  const picture = pictureBox(STAGE);
  return (
    <Column>
      {[0, 3, 4].map((step) => (
        <View key={step} style={styles.stage}>
          <View style={[styles.window, picture]}>
            <LessonPicture ground={UNDER.paper} />
          </View>
          <Watermark text={LONG_NAME} step={step} moving={false} blend />
        </View>
      ))}
    </Column>
  );
}

/** Android 9 and older: no blending, so the opposite of what is known to be under the name. */
function fallback() {
  const frames: { picture: PictureTone; node: ReactNode }[] = [
    { picture: 'dark', node: <PlayMark /> },
    { picture: 'light', node: <LessonPicture ground={UNDER.paper} /> },
  ];
  return (
    <Column>
      {frames.map(({ picture, node }) => (
        <VideoFrame key={picture}>
          <View style={styles.center}>{node}</View>
          <Watermark text={NAME} step={1} moving={false} blend={false} picture={picture} />
        </VideoFrame>
      ))}
    </Column>
  );
}

export const watermarkGallery: GalleryEntry[] = [
  {
    id: 'video-watermark-light',
    title: 'Video, username over white and paper',
    group: g,
    render: light,
  },
  {
    id: 'video-watermark-dark',
    title: 'Video, username over black and ink',
    group: g,
    render: dark,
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
    id: 'video-watermark-fallback',
    title: 'Video, username where blending is not available',
    group: g,
    render: fallback,
  },
];

const styles = StyleSheet.create({
  column: { gap: layout.sectionGap },
  item: { gap: space(2) },
  caption: { paddingHorizontal: space(6) },
  fill: { ...StyleSheet.absoluteFill },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  picture: { ...StyleSheet.absoluteFill, padding: space(6), gap: space(3) },
  rule: { height: layout.hairline, backgroundColor: colors.line },
  stage: {
    width: STAGE.width,
    height: STAGE.height,
    alignSelf: 'center',
    backgroundColor: colors.inkDeep,
  },
  window: { position: 'absolute', overflow: 'hidden' },
});
