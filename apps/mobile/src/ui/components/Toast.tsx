import { CircleAlert, CircleCheck, Info } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { strings } from '../../strings';
import { colors, elevation, layout, motion, radius, space, type ColorToken } from '../theme';
import { ErrorDetails, wordsOf, type ErrorWords } from './ErrorDetails';
import { Icon } from './Icon';
import { Text } from './Text';

export type ToastTone = 'info' | 'success' | 'danger';

interface ToastItem {
  id: number;
  message: ErrorWords;
  tone: ToastTone;
}

interface ToastState {
  current: ToastItem | null;
  show: (message: ErrorWords, tone?: ToastTone) => void;
  hide: () => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, tone = 'info') => set({ current: { id: nextId++, message, tone } }),
  hide: () => set({ current: null }),
}));

/** Show a short confirmation: "Code sent", "Saved". */
export const toast = {
  show: (message: ErrorWords, tone?: ToastTone) => useToastStore.getState().show(message, tone),
  hide: () => useToastStore.getState().hide(),
};

const TONE: Record<ToastTone, { icon: typeof Info; color: ColorToken }> = {
  info: { icon: Info, color: 'linkOnInk' },
  success: { icon: CircleCheck, color: 'successOnInk' },
  danger: { icon: CircleAlert, color: 'dangerOnInk' },
};

/** The whole toast in one label: a pressable hides the texts inside it from a screen reader. */
const spoken = (message: ErrorWords): string =>
  typeof message === 'string'
    ? message
    : `${message.message} ${strings.errorNotes.code(message.code)}`;

const VISIBLE_MS = 4000;

/** Put once near the root. Shows the current toast above the content, then lets it go. */
export function ToastHost() {
  const current = useToastStore((s) => s.current);
  const hide = useToastStore((s) => s.hide);
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!current) return;
    AccessibilityInfo.announceForAccessibility(spoken(current.message));
    opacity.setValue(0);
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion.press,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [current, hide, opacity]);

  if (!current) return null;
  const tone = TONE[current.tone];
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.host, { bottom: insets.bottom + space(4), opacity }]}
    >
      <Pressable
        onPress={hide}
        accessibilityRole="alert"
        accessibilityLabel={spoken(current.message)}
        accessibilityHint={strings.kit.dismiss}
        style={styles.toast}
      >
        <Icon icon={tone.icon} tone={tone.color} size={20} />
        <View style={styles.text}>
          <Text variant="body" tone="onInk">
            {wordsOf(current.message)}
          </Text>
          <ErrorDetails error={current.message} tone="onInk" />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    backgroundColor: colors.ink,
    borderRadius: radius.control,
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    minHeight: layout.tapTarget,
    maxWidth: layout.maxContentWidth,
    ...elevation,
  },
  text: { flexShrink: 1 },
});
