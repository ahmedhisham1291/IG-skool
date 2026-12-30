import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, layout, radius, space, type ColorToken } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'text';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** On an ink surface: the primary button turns white with an ink label. */
  onInk?: boolean;
  /** Destructive actions are red. */
  destructive?: boolean;
  loading?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  /** Spoken instead of the label when the label alone is not clear. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
  testID?: string;
}

interface Look {
  background: ColorToken | null;
  pressed: ColorToken | null;
  border: ColorToken | null;
  label: ColorToken;
}

function lookFor(variant: ButtonVariant, onInk: boolean, destructive: boolean): Look {
  if (variant === 'primary') {
    if (onInk)
      return { background: 'light', pressed: 'lightPressed', border: null, label: 'onLight' };
    if (destructive)
      return { background: 'dangerAction', pressed: 'dangerAction', border: null, label: 'onInk' };
    return { background: 'action', pressed: 'actionPressed', border: null, label: 'onInk' };
  }
  if (variant === 'secondary') {
    if (onInk) return { background: null, pressed: 'inkDeep', border: 'onInkLine', label: 'onInk' };
    return {
      background: 'surface',
      pressed: 'paper',
      border: 'line',
      label: destructive ? 'danger' : 'text',
    };
  }
  const label: ColorToken = destructive ? 'danger' : onInk ? 'linkOnInk' : 'link';
  return { background: null, pressed: null, border: null, label };
}

/**
 * One primary action per screen: full width, ink, white label. Secondary actions are outlined,
 * third-level actions are text. A spinner appears only here, while the action runs.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  onInk = false,
  destructive = false,
  loading = false,
  disabled = false,
  icon,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const look = lookFor(variant, onInk, destructive);
  const inactive = disabled || loading;
  const isText = variant === 'text';
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      hitSlop={isText ? 8 : undefined}
      style={({ pressed }) => [
        isText ? styles.text : styles.block,
        look.background && { backgroundColor: colors[look.background] },
        look.border && { borderWidth: layout.hairline, borderColor: colors[look.border] },
        pressed && look.pressed && { backgroundColor: colors[look.pressed] },
        pressed && isText && styles.textPressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[look.label]} accessibilityLabel={label} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon icon={icon} tone={look.label} size={20} /> : null}
          <Text variant="button" tone={look.label} align="center">
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: {
    minHeight: layout.buttonHeight,
    borderRadius: radius.control,
    paddingHorizontal: space(5),
    paddingVertical: space(3),
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  text: {
    minHeight: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  textPressed: { opacity: 0.6 },
  content: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  disabled: { opacity: 0.45 },
});
