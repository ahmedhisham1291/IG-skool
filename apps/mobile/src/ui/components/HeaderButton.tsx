import { ChevronLeft, X } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { strings } from '../../strings';
import { layout, radius, space } from '../theme';
import { Icon } from './Icon';

export interface HeaderButtonProps {
  /** Back goes one step up; close leaves a flow (the quiz and exam players). */
  kind: 'back' | 'close';
  onPress: () => void;
  /** On an ink band, such as the lesson screen's. */
  onInk?: boolean;
  /** Overrides the default label ("Back" or "Close"). */
  accessibilityLabel?: string;
}

/**
 * The one control at the top left of a screen. Every header uses it, so back and close sit in
 * the same place everywhere: a 44 point target whose icon lines up with the 24 point margin.
 */
export function HeaderButton({
  kind,
  onPress,
  onInk = false,
  accessibilityLabel,
}: HeaderButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ?? (kind === 'back' ? strings.kit.back : strings.kit.close)
      }
      hitSlop={4}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon icon={kind === 'back' ? ChevronLeft : X} tone={onInk ? 'onInk' : 'text'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    marginLeft: -space(2.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
  pressed: { opacity: 0.6 },
});
