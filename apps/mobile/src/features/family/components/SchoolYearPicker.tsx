// The child's school year: one of Year 7 to Year 12, as a row of six choices. The years come
// from packages/shared (adr 0033); the server refuses any other value.
import { SCHOOL_YEARS, type SchoolYear } from '@ig-skool/shared';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Text, colors, haptics, layout, radius, space } from '@/ui';

const words = strings.family.form;

export interface SchoolYearPickerProps {
  value: SchoolYear | undefined;
  onChange: (year: SchoolYear) => void;
  error?: string;
}

export function SchoolYearPicker({ value, onChange, error }: SchoolYearPickerProps) {
  return (
    <View style={styles.wrap}>
      <Text variant="label">{words.schoolYear}</Text>
      <View
        style={[styles.track, error ? styles.trackError : null]}
        accessibilityRole="radiogroup"
        accessibilityLabel={words.schoolYear}
      >
        {SCHOOL_YEARS.map((year) => {
          const selected = year === value;
          return (
            <Pressable
              key={year}
              testID={`school-year-${year}`}
              onPress={() => {
                if (selected) return;
                haptics.selection();
                onChange(year);
              }}
              accessibilityRole="radio"
              accessibilityLabel={words.year(year)}
              accessibilityState={{ checked: selected }}
              style={[styles.option, selected && styles.selected]}
            >
              <Text variant="label" tone={selected ? 'onInk' : 'textMuted'} align="center">
                {String(year)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text
        variant="caption"
        tone={error ? 'danger' : 'textMuted'}
        accessibilityRole={error ? 'alert' : undefined}
      >
        {error ?? words.schoolYearHint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(2) },
  track: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    padding: 3,
    gap: 3,
  },
  trackError: { borderColor: colors.danger },
  option: {
    flex: 1,
    minHeight: layout.tapTarget,
    borderRadius: radius.control - 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.action },
});
