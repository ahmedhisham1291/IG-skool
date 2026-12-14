// The kid's username floating over the video, moving to a new spot every 10 seconds, so a
// recording made with another camera still names its source. White text on a small ink chip
// reads over a white lesson frame and over a dark one alike (colors.watermark). It is placed
// inside the picture itself, clear of the bars a fitted video leaves, and it ignores touches.
import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Text, colors, radius, space } from '@/ui';
import {
  WATERMARK_MOVE_MS,
  pictureBox,
  watermarkMaxWidth,
  watermarkOrigin,
  type Size,
} from '../model/playback';

/** The label follows the device text size up to this, so it never grows over the lesson. */
export const WATERMARK_MAX_FONT_SCALE = 1.5;

export interface WatermarkProps {
  text: string;
  /** Starting spot; the gallery fixes it. */
  step?: number;
  moving?: boolean;
}

const NONE: Size = { width: 0, height: 0 };

function sizeOf(event: LayoutChangeEvent): Size {
  const { width, height } = event.nativeEvent.layout;
  return { width, height };
}

export function Watermark({ text, step: first = 0, moving = true }: WatermarkProps) {
  const [step, setStep] = useState(first);
  const [frame, setFrame] = useState<Size>(NONE);
  const [label, setLabel] = useState<Size>(NONE);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setStep((s) => s + 1), WATERMARK_MOVE_MS);
    return () => clearInterval(timer);
  }, [moving]);
  const picture = pictureBox(frame);
  const origin = watermarkOrigin(step, picture, label);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.layer}
      onLayout={(e) => setFrame(sizeOf(e))}
      testID="video-watermark-layer"
    >
      <View
        style={[
          styles.chip,
          { left: origin.left, top: origin.top, maxWidth: watermarkMaxWidth(picture) },
        ]}
        onLayout={(e) => setLabel(sizeOf(e))}
        testID="video-watermark-chip"
      >
        <Text
          variant="label"
          tone="onInk"
          maxFontSizeMultiplier={WATERMARK_MAX_FONT_SCALE}
          testID="video-watermark"
        >
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill },
  chip: {
    position: 'absolute',
    backgroundColor: colors.watermark,
    borderRadius: radius.round,
    paddingHorizontal: space(2.5),
    paddingVertical: space(0.5),
  },
});
