// The tour over a page: everything is dimmed but the place of the step, and nothing under it can be
// pressed. Back on Android goes one step back, then out.
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { ViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, space } from '@/ui';
import { useSpot } from '../hooks/useSpot';
import { cardTop, type Frame, type Rect } from '../model/place';
import type { TourStep } from '../model/tours';
import { TourCard } from './TourCard';

/** The height a card is taken to have before it is drawn once. */
const CARD_GUESS = 280;

export interface TourLayerProps {
  steps: readonly TourStep[];
  onEnd: (end: { finished: boolean; never: boolean }) => void;
  /** The step to begin with (gallery). */
  start?: number;
}

/** Four dark panes around the light, or one over the whole page. */
function Dim({ hole, frame }: { hole: Rect | null; frame: Frame }) {
  if (!hole) return <View style={[StyleSheet.absoluteFill, styles.dim]} />;
  const right = hole.x + hole.width;
  const below = hole.y + hole.height;
  const { width } = frame;
  return (
    <>
      <View style={[styles.dim, styles.at, { top: 0, left: 0, width, height: hole.y }]} />
      <View style={[styles.dim, styles.at, { top: below, left: 0, width, bottom: 0 }]} />
      <View
        style={[
          styles.dim,
          styles.at,
          { top: hole.y, left: 0, width: hole.x, height: hole.height },
        ]}
      />
      <View
        style={[
          styles.dim,
          styles.at,
          { top: hole.y, left: right, width: Math.max(0, width - right), height: hole.height },
        ]}
      />
      <View
        testID="tour-light"
        style={[
          styles.at,
          styles.light,
          { top: hole.y, left: hole.x, width: hole.width, height: hole.height },
        ]}
      />
    </>
  );
}

export function TourLayer({ steps, onEnd, start = 0 }: TourLayerProps) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [size, setSize] = useState({ width: window.width, height: window.height });
  const frame: Frame = { ...size, top: insets.top, bottom: insets.bottom };
  const layer = useRef<ViewInstance>(null);
  const [index, setIndex] = useState(start);
  const [never, setNever] = useState(false);
  const [cardHeight, setCardHeight] = useState(CARD_GUESS);
  const spot = useSpot(steps, index, layer, frame);
  const step = spot ? steps[spot.index] : undefined;

  useEffect(() => {
    if (step) AccessibilityInfo.announceForAccessibility(`${step.title}. ${step.body}`);
  }, [step]);

  const back = () => (index > 0 ? setIndex(index - 1) : onEnd({ finished: false, never }));
  const next = () =>
    index < steps.length - 1 ? setIndex(index + 1) : onEnd({ finished: true, never });
  const onBackKey = useRef(back);
  useEffect(() => {
    onBackKey.current = back;
  });
  useEffect(() => {
    const key = BackHandler.addEventListener('hardwareBackPress', () => {
      onBackKey.current();
      return true;
    });
    return () => key.remove();
  }, []);

  return (
    <View
      ref={layer}
      collapsable={false}
      style={StyleSheet.absoluteFill}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width > 0 && (width !== size.width || height !== size.height))
          setSize({ width, height });
      }}
      accessibilityViewIsModal
      testID="tour"
    >
      <Dim hole={spot?.hole ?? null} frame={frame} />
      {spot && step ? (
        <View
          style={[
            styles.card,
            {
              top: cardTop(spot.hole, cardHeight, frame),
              maxHeight: frame.height - frame.top - frame.bottom - space(6),
            },
          ]}
          onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
        >
          <TourCard
            step={step}
            number={spot.index + 1}
            total={steps.length}
            never={never}
            onNever={() => setNever(!never)}
            onBack={back}
            onNext={next}
            onSkip={() => onEnd({ finished: false, never })}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  at: { position: 'absolute' },
  dim: { backgroundColor: colors.tourScrim },
  light: { borderWidth: 2, borderColor: colors.brass, borderRadius: 4 },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    marginHorizontal: space(4),
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
});
