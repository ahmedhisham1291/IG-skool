// The kid's username floating over the video, moving to a new spot every 20 seconds, so a
// recording made with another camera still names its source. It ignores touches.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui';
import { WATERMARK_MOVE_MS, watermarkSpot } from '../model/playback';

export interface WatermarkProps {
  text: string;
  /** Starting spot; the gallery fixes it. */
  step?: number;
  moving?: boolean;
}

export function Watermark({ text, step: first = 0, moving = true }: WatermarkProps) {
  const [step, setStep] = useState(first);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setStep((s) => s + 1), WATERMARK_MOVE_MS);
    return () => clearInterval(timer);
  }, [moving]);
  const spot = watermarkSpot(step);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.layer}
    >
      <Text
        variant="label"
        tone="watermark"
        style={[styles.text, { left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }]}
        maxFontSizeMultiplier={1}
        testID="video-watermark"
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill },
  text: { position: 'absolute' },
});
