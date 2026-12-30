import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { haptics } from '../haptics';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { colors, layout, motion, radius } from '../theme';

export interface SwitchProps {
  value: boolean;
  onChange: (value: boolean) => void;
  /** What the switch turns on: "Push notifications". */
  accessibilityLabel: string;
  accessibilityHint?: string;
  disabled?: boolean;
  testID?: string;
}

const TRACK_W = 48;
const TRACK_H = 28;
const THUMB = 22;
const TRAVEL = TRACK_W - THUMB - 6;

/** An on and off control: ink when on, a hairline track when off. Sits at the end of a Row. */
export function Switch({
  value,
  onChange,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
  testID,
}: SwitchProps) {
  const reduced = useReducedMotion();
  const [position] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    Animated.timing(position, {
      toValue: value ? 1 : 0,
      duration: reduced ? 0 : motion.press,
      useNativeDriver: false,
    }).start();
  }, [value, reduced, position]);
  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] });
  return (
    <Pressable
      testID={testID}
      onPress={() => {
        haptics.selection();
        onChange(!value);
      }}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value, disabled }}
      hitSlop={8}
      style={[styles.target, disabled && styles.disabled]}
    >
      <View style={[styles.track, value ? styles.on : styles.off]}>
        <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: layout.tapTarget, justifyContent: 'center' },
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    padding: 2,
    justifyContent: 'center',
  },
  on: { backgroundColor: colors.action, borderColor: colors.action },
  off: { backgroundColor: colors.line, borderColor: colors.line },
  thumb: {
    width: THUMB,
    height: THUMB,
    marginLeft: 1,
    borderRadius: radius.round,
    backgroundColor: colors.light,
  },
  disabled: { opacity: 0.45 },
});
