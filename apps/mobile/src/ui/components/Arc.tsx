import { useEffect, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { formatPercent, wholePercent } from '@/lib/format';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { colors, motion, type ColorToken } from '../theme';
import { arcPath, clampProgress, easeOut, pointAt } from './arcGeometry';

export type ArcTone = 'brass' | 'sky' | 'danger';

export interface ArcProps {
  /** 0 to 1. */
  progress: number;
  /** What the arc measures, spoken with its value: "Lesson progress". */
  accessibilityLabel: string;
  /** Spoken value; a percentage when left out. */
  accessibilityValueText?: string;
  /** The value as a whole number from 0 to 100, for a value with a mark of its own. */
  accessibilityValueNow?: number;
  size?: number;
  tone?: ArcTone;
  /** On an ink surface the track is a faint white line. */
  onInk?: boolean;
  /** Draw from empty once when it appears (600 ms); a cross-fade with Reduce Motion. */
  animate?: boolean;
  /** Inside the arc: a grade in the Numeral style, or a small label. */
  children?: ReactNode;
}

const STROKE = 3;
const DOT = 3.5;

/** The share of the drawing done, 0 to 1: runs once over 600 ms when the arc animates. */
function useDrawing(drawing: boolean): number {
  const [share, setShare] = useState(drawing ? 0 : 1);
  useEffect(() => {
    if (!drawing) return;
    let frame = 0;
    const startedAt = Date.now();
    const tick = () => {
      const t = (Date.now() - startedAt) / motion.arc;
      setShare(easeOut(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [drawing]);
  return drawing ? share : 1;
}

/**
 * The signature: a thin arc with a point at its end, drawn the way a compass draws.
 * Brass for progress, sky for the exam timer, danger in its last minute.
 */
export function Arc({
  progress,
  accessibilityLabel,
  accessibilityValueText,
  accessibilityValueNow,
  size = 56,
  tone = 'brass',
  onInk = false,
  animate = false,
  children,
}: ArcProps) {
  const target = clampProgress(progress);
  const reduced = useReducedMotion();
  const drawn = target * useDrawing(animate && !reduced);
  const [fade] = useState(() => new Animated.Value(animate && reduced ? 0 : 1));
  useEffect(() => {
    if (animate && reduced) {
      Animated.timing(fade, { toValue: 1, duration: motion.screen, useNativeDriver: true }).start();
    }
  }, [animate, reduced, fade]);

  const center = size / 2;
  const radius = center - DOT - 0.5;
  const strokeColor = colors[tone as ColorToken];
  const end = pointAt(center, radius, drawn);
  return (
    <Animated.View
      style={[styles.wrap, { width: size, height: size, opacity: fade }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: accessibilityValueNow ?? wholePercent(target * 100),
        text: accessibilityValueText ?? formatPercent(target * 100),
      }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={onInk ? colors.onInkLine : colors.line}
          strokeWidth={1}
          fill="none"
        />
        {drawn > 0 ? (
          <Path
            d={arcPath(center, radius, drawn)}
            stroke={strokeColor}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
        <Circle cx={end.x} cy={end.y} r={DOT} fill={strokeColor} />
      </Svg>
      {children ? <View style={styles.inside}>{children}</View> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  inside: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
