// A square button beside the main one: an icon, as high as the button, with a spoken name.
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { Icon, colors, haptics, layout, radius } from '@/ui';

export function SquareButton(props: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        haptics.selection();
        props.onPress();
      }}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: props.disabled, selected: props.active }}
      style={({ pressed }) => [
        styles.square,
        props.active && styles.squareActive,
        pressed && styles.pressed,
        props.disabled && styles.disabled,
      ]}
    >
      <Icon icon={props.icon} tone={props.active ? 'brassText' : 'text'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  square: {
    width: layout.buttonHeight,
    height: layout.buttonHeight,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareActive: { borderColor: colors.brass },
  pressed: { backgroundColor: colors.paper },
  disabled: { opacity: 0.45 },
});
