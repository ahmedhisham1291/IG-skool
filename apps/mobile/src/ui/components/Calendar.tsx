// One month to pick a day from. Plain views, so it looks the same on both phones and needs no
// native picker. Weeks begin on Sunday, as everywhere in the app.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { colors, layout, radius, space } from '../theme';
import { ChevronLeft, ChevronRight } from '../icons';
import { Icon } from './Icon';
import { Text } from './Text';

const words = strings.kit.calendar;

export interface CalendarProps {
  value: Date | null;
  /** The first and the last day that can be picked. */
  min: Date;
  max: Date;
  onChange: (day: Date) => void;
}

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const monthOf = (d: Date, by = 0) => new Date(d.getFullYear(), d.getMonth() + by, 1);

function MonthButton(props: { back: boolean; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.back ? words.previous : words.next}
      accessibilityState={{ disabled: props.disabled }}
      style={[styles.turn, props.disabled && styles.off]}
    >
      <Icon icon={props.back ? ChevronLeft : ChevronRight} />
    </Pressable>
  );
}

export function Calendar({ value, min, max, onChange }: CalendarProps) {
  const [month, setMonth] = useState(() => monthOf(value ?? min));
  const first = midnight(min);
  const last = midnight(max);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: month.getDay() }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  return (
    <View style={styles.calendar}>
      <View style={styles.head}>
        <MonthButton
          back
          disabled={month <= monthOf(first)}
          onPress={() => setMonth(monthOf(month, -1))}
        />
        <Text variant="heading" accessibilityLiveRegion="polite">
          {words.month(words.months[month.getMonth()]!, month.getFullYear())}
        </Text>
        <MonthButton
          back={false}
          disabled={month >= monthOf(last)}
          onPress={() => setMonth(monthOf(month, 1))}
        />
      </View>
      <View style={styles.grid}>
        {words.weekdays.map((name) => (
          <View key={name} style={styles.cell} importantForAccessibility="no">
            <Text variant="caption" tone="textMuted">
              {name}
            </Text>
          </View>
        ))}
        {cells.map((n, i) => {
          if (n === null) return <View key={`before-${i}`} style={styles.cell} />;
          const day = new Date(month.getFullYear(), month.getMonth(), n);
          const off = day < first || day > last;
          const on = value !== null && midnight(value).getTime() === day.getTime();
          return (
            <Pressable
              key={n}
              onPress={() => onChange(day)}
              disabled={off}
              accessibilityRole="button"
              accessibilityLabel={words.day(n, words.months[month.getMonth()]!)}
              accessibilityState={{ selected: on, disabled: off }}
              style={styles.cell}
            >
              <View style={[styles.day, on && styles.on]}>
                <Text variant="body" tone={on ? 'onInk' : off ? 'textMuted' : 'text'} tabular>
                  {String(n)}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: space(2) },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  turn: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    minHeight: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { backgroundColor: colors.action },
});
