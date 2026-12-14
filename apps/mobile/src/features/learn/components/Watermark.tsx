// The kid's username floating over the video, moving to a new spot every 10 seconds, so a
// recording made with another camera still names its source. The letters are white drawn with a
// "difference" blend, so they take the opposite colour of the picture under them at every moment:
// black over white, white over black, yellow over blue. Over mid-tones the opposite is close to
// the picture itself, so a 1-point ink ring outside the letters keeps them readable. Where the
// platform cannot blend (Android 9 and older), the letters take the opposite of what is known to
// be under them: white before the first frame, ink over the lesson's paper.
//
// Both layers are direct children of the video's frame: React Native blends a view only with
// its siblings. They ignore touches and are hidden from the screen reader.
import { useEffect, useId, useState } from 'react';
import {
  Platform,
  Text as NativeText,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Defs, Mask, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts, type } from '@/ui';
import {
  WATERMARK_MOVE_MS,
  pictureBox,
  watermarkMaxWidth,
  watermarkOrigin,
  type Size,
} from '../model/playback';
import {
  WATERMARK_PAD,
  WATERMARK_RING_STROKE,
  canBlend,
  fallbackTone,
  fitScale,
  watermarkFontSize,
  type PictureTone,
} from '../model/watermark';

export interface WatermarkProps {
  text: string;
  /** Starting spot; the gallery fixes it. */
  step?: number;
  moving?: boolean;
  /** What is under the name when the platform cannot blend: dark until the first frame. */
  picture?: PictureTone;
  /** Overrides the platform check; the gallery and the tests show both ways. */
  blend?: boolean;
}

/**
 * Android draws video on a SurfaceView by default, a hole in the window that views cannot blend
 * with; a TextureView is drawn with the views, so the name can blend with it. It costs some
 * battery and frame timing (and would rule out secure DRM output later), so it is used only where
 * blending is on. iOS ignores the prop. It must not change while the view is mounted.
 */
export const VIDEO_SURFACE: 'textureView' | 'surfaceView' = canBlend(Platform.OS, Platform.Version)
  ? 'textureView'
  : 'surfaceView';

const NONE: Size = { width: 0, height: 0 };
const LABEL = { fontSize: type.label.fontSize ?? 13, lineHeight: type.label.lineHeight ?? 18 };
/** Where the baseline sits in the label's line, as a share of the font size below the middle. */
const BASELINE_SHIFT = 0.35;

function sizeOf(event: LayoutChangeEvent): Size {
  const { width, height } = event.nativeEvent.layout;
  return { width, height };
}

function useStep(first: number, moving: boolean) {
  const [step, setStep] = useState(first);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setStep((s) => s + 1), WATERMARK_MOVE_MS);
    return () => clearInterval(timer);
  }, [moving]);
  return step;
}

export function Watermark({
  text,
  step: first = 0,
  moving = true,
  picture = 'light',
  blend = canBlend(Platform.OS, Platform.Version),
}: WatermarkProps) {
  const step = useStep(first, moving);
  const { fontScale } = useWindowDimensions();
  const [frame, setFrame] = useState<Size>(NONE);
  const [natural, setNatural] = useState<Size>(NONE);
  const maskId = `wm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const fontSize = watermarkFontSize(LABEL.fontSize, fontScale);
  const lineHeight = watermarkFontSize(LABEL.lineHeight, fontScale);
  const box = pictureBox(frame);
  const k = fitScale(natural.width, watermarkMaxWidth(box));
  const size = { width: (natural.width + 2 * WATERMARK_PAD) * k, height: lineHeight * k };
  const origin = watermarkOrigin(step, box, size);
  const place = { left: origin.left, top: origin.top, width: size.width, height: size.height };
  const glyphs = {
    x: WATERMARK_PAD * k,
    y: size.height / 2 + BASELINE_SHIFT * fontSize * k,
    fontSize: fontSize * k,
    fontFamily: fonts.interMedium,
  };
  const fill = blend ? colors.onInk : colors[fallbackTone(picture)];
  const hidden = {
    pointerEvents: 'none' as const,
    accessibilityElementsHidden: true,
    importantForAccessibility: 'no-hide-descendants' as const,
  };

  return (
    <>
      <View
        {...hidden}
        style={styles.layer}
        onLayout={(e) => setFrame(sizeOf(e))}
        testID="video-watermark-layer"
      >
        <View style={styles.measure}>
          <NativeText
            allowFontScaling={false}
            style={[styles.measureText, { fontSize, lineHeight }]}
            onLayout={(e) => setNatural(sizeOf(e))}
            testID="video-watermark-measure"
          >
            {text}
          </NativeText>
        </View>
        <View style={[styles.place, place]} testID="video-watermark-ring">
          <Svg width={size.width} height={size.height}>
            <Defs>
              <Mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x={0}
                y={0}
                width={size.width}
                height={size.height}
              >
                <Rect width={size.width} height={size.height} fill={colors.onInk} />
                <SvgText {...glyphs} fill={colors.inkDeep} fillOpacity={1}>
                  {text}
                </SvgText>
              </Mask>
            </Defs>
            <SvgText
              {...glyphs}
              fill="none"
              stroke={colors.ink}
              strokeWidth={WATERMARK_RING_STROKE * k}
              strokeLinejoin="round"
              testID="video-watermark-ring-text"
              mask={`url(#${maskId})`}
            >
              {text}
            </SvgText>
          </Svg>
        </View>
      </View>
      <View
        {...hidden}
        style={[styles.layer, blend && styles.blend]}
        testID="video-watermark-blend"
      >
        <View style={[styles.place, place]} testID="video-watermark-chip">
          <Svg width={size.width} height={size.height}>
            <SvgText {...glyphs} fill={fill} testID="video-watermark">
              {text}
            </SvgText>
          </Svg>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill },
  blend: { mixBlendMode: 'difference' },
  place: { position: 'absolute' },
  // Measures the name at its natural width: wide enough never to wrap, and never drawn.
  measure: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 4000,
    opacity: 0,
    alignItems: 'flex-start',
  },
  measureText: { fontFamily: fonts.interMedium },
});
