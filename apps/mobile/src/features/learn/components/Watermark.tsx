// The kid's username over the video, so a recording made with another camera still names its
// source. One plain line of small, regular, faint grey text (colors.watermark): no chip, no
// outline, no blend. It sits in a corner of the picture, clear of the burnt-in captions and the
// player's controls, and moves to another corner at random every 10 seconds. It ignores touches
// and is hidden from the screen reader; nothing in the app turns it off. A name still too wide at
// the 11-point floor (a long run of m and w in the smallest mini player) is cut in the middle at
// the picture's width, so it never runs past the edge.
import {
  WATERMARK_CORNERS,
  WATERMARK_MOVE_MS,
  nextWatermarkCorner,
  type WatermarkCorner,
} from '@ig-skool/shared';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Text, fonts } from '@/ui';
import { pictureBox, type Box, type Size } from '../model/playback';
import {
  WATERMARK_FONT_SIZE,
  WATERMARK_LINE_HEIGHT,
  allowedCorners,
  cornerBox,
  fitScale,
  watermarkMaxWidth,
  watermarkScale,
} from '../model/watermark';

export interface WatermarkProps {
  text: string;
  /** Starting corner; random when left out. The gallery fixes it. */
  corner?: WatermarkCorner;
  moving?: boolean;
  /** Areas over the picture the name must not cover, in the frame's points (a close button), or
   * a rule that gives them for the frame's size as measured (a window the kid resizes). */
  avoid?: readonly Box[] | ((frame: Size) => readonly Box[]);
  /** 0 to 1; the tests fix it. */
  random?: () => number;
}

const NONE: Size = { width: 0, height: 0 };
const NO_AREAS: readonly Box[] = [];

function sizeOf(event: LayoutChangeEvent): Size {
  const { width, height } = event.nativeEvent.layout;
  return { width, height };
}

/** Sizes closer than this are the same: rounding while the name is measured, shrunk and measured
 * again must not set state again, or layout would chase itself. */
const SAME = 0.5;

/** Keeps the previous size when the new one is the same within rounding. */
function settle(previous: Size, next: Size): Size {
  const same =
    Math.abs(previous.width - next.width) < SAME && Math.abs(previous.height - next.height) < SAME;
  return same ? previous : next;
}

/** The current corner: moves every 10 seconds to another allowed corner. */
function useCorner(
  first: WatermarkCorner | undefined,
  moving: boolean,
  random: () => number,
  allowed: readonly WatermarkCorner[],
) {
  const [corner, setCorner] = useState<WatermarkCorner>(
    () => first ?? nextWatermarkCorner(null, random),
  );
  const latest = useRef(allowed);
  useEffect(() => {
    latest.current = allowed;
  });
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(
      () => setCorner((c) => nextWatermarkCorner(c, random, latest.current)),
      WATERMARK_MOVE_MS,
    );
    return () => clearInterval(timer);
  }, [moving, random]);
  return allowed.includes(corner) ? corner : (allowed[0] ?? corner);
}

export function Watermark({
  text,
  corner: first,
  moving = true,
  avoid = NO_AREAS,
  random = Math.random,
}: WatermarkProps) {
  const { fontScale } = useWindowDimensions();
  const [frame, setFrame] = useState<Size>(NONE);
  // The name's width at full size, whatever size it was drawn at when measured, for this text.
  const [measured, setMeasured] = useState<{ text: string; size: Size }>({ text, size: NONE });
  const full = measured.text === text ? measured.size : NONE;
  const picture = pictureBox(frame);
  const maxWidth = watermarkMaxWidth(picture);
  const size = WATERMARK_FONT_SIZE * watermarkScale(fontScale);
  const k = fitScale(full.width, maxWidth, WATERMARK_FONT_SIZE / size);
  const fontSize = size * k;
  const lineHeight = WATERMARK_LINE_HEIGHT * watermarkScale(fontScale) * k;
  // Wider than the picture even at the floor: bound to its width, so a measure gives only that.
  const cut = full.width * k > maxWidth + SAME;
  const label = { width: Math.min(full.width * k, maxWidth), height: lineHeight };
  const areas = typeof avoid === 'function' ? avoid(frame) : avoid;
  const allowed = allowedCorners(picture, label, areas);
  const corner = useCorner(first, moving, random, allowed.length ? allowed : WATERMARK_CORNERS);
  const box = cornerBox(corner, picture, label);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.layer}
      onLayout={(e) => {
        const next = sizeOf(e);
        setFrame((previous) => settle(previous, next));
      }}
      testID="video-watermark-layer"
    >
      <View style={[styles.line, { left: box.left, top: box.top }]} testID="video-watermark-line">
        <Text
          tone="watermark"
          allowFontScaling={false}
          numberOfLines={1}
          ellipsizeMode="middle"
          style={[styles.text, { fontSize, lineHeight }, cut ? { maxWidth } : null]}
          onLayout={(e) => {
            if (cut) return;
            const drawn = sizeOf(e);
            const next = { width: drawn.width / k, height: drawn.height / k };
            setMeasured((previous) => {
              if (previous.text !== text) return { text, size: next };
              const kept = settle(previous.size, next);
              return kept === previous.size ? previous : { text, size: kept };
            });
          }}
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
  // Wide enough that the name never wraps; it is measured, then shrunk to fit if needed.
  line: { position: 'absolute', width: 4000, alignItems: 'flex-start' },
  text: { fontFamily: fonts.inter },
});
