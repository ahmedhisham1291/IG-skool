// One thing to agree to or to switch off, with its words beside the box; the whole line is the button.
import { Pressable, StyleSheet, View } from 'react-native';
import { Check } from '../icons';
import { colors, layout, space } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  testID?: string;
}

export function Checkbox({ label, checked, onToggle, testID }: CheckboxProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.line, pressed && styles.pressed]}
      testID={testID}
    >
      <View style={[styles.box, checked && styles.boxOn]}>
        {checked ? <Icon icon={Check} tone="onInk" size={16} /> : null}
      </View>
      <Text variant="body" style={styles.flex}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(3),
    minHeight: layout.tapTarget,
    paddingVertical: space(1),
  },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  box: {
    width: 24,
    height: 24,
    marginTop: -1,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.action,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.action },
});
