// This week's seven days: studied, rest, or still to come (docs/adr/0170).
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, layout, radius, space } from '@/ui';
import { Check } from '@/ui/icons';
import type { DayMark } from '../model/streak';

const words = strings.rewards.streak;

export function WeekDays({ week }: { week: readonly DayMark[] }) {
  return (
    <View style={styles.week}>
      {week.map((mark, i) => (
        <View
          key={words.dayNames[i]}
          style={styles.day}
          accessible
          accessibilityLabel={`${words.dayNames[i]}: ${words.marks[mark]}`}
        >
          <Text variant="caption" tone="textMuted">
            {words.dayNames[i]!.slice(0, 2)}
          </Text>
          <View
            style={[
              styles.disc,
              mark === 'studied' && styles.studied,
              mark === 'today' && styles.today,
            ]}
          >
            {mark === 'studied' ? <Icon icon={Check} tone="onLight" size={18} /> : null}
            {mark === 'rest' ? <View style={styles.rest} /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: space(1) },
  disc: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studied: { backgroundColor: colors.brass, borderColor: colors.brass },
  today: { borderWidth: 2, borderColor: colors.brass },
  rest: { width: 12, height: 2, borderRadius: 1, backgroundColor: colors.textMuted },
});
