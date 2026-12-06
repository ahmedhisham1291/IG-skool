import { Pressable, StyleSheet, View } from 'react-native';
import { haptics } from '../haptics';
import { colors, layout, radius, space } from '../theme';
import { Text } from './Text';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

/** One choice among two to four views of the same screen: Notes, Quiz, Exam, Files. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedProps<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            style={[styles.segment, selected && styles.selected]}
          >
            <Text variant="label" tone={selected ? 'text' : 'textMuted'} align="center">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    minHeight: layout.tapTarget - 6,
    borderRadius: radius.control - 3,
    borderWidth: layout.hairline,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space(2),
  },
  selected: { backgroundColor: colors.surface, borderColor: colors.line },
});
