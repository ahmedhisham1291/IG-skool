// The ink card that leads the family home: how many children, lessons done, average grade.
import { StyleSheet, View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Card, Text, colors, layout, space } from '@/ui';
import type { FamilyTotals } from '../model/summary';

const words = strings.family.home.stats;

function Stat({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <View
      style={[styles.stat, !first && styles.divider]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text variant="title" tone="onInk" tabular>
        {value}
      </Text>
      <Text variant="caption" tone="onInkMuted">
        {label}
      </Text>
    </View>
  );
}

export function FamilyStats({ totals }: { totals: FamilyTotals }) {
  return (
    <Card variant="ink" testID="family-stats">
      <View style={styles.row}>
        <Stat first label={words.children} value={String(totals.kids)} />
        <Stat label={words.lessons} value={String(totals.lessonsCompleted)} />
        <Stat
          label={words.average}
          value={totals.averagePct === null ? '–' : formatPercent(totals.averagePct)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space(4) },
  stat: { flex: 1, gap: space(1) },
  divider: {
    paddingLeft: space(4),
    borderLeftWidth: layout.hairline,
    borderLeftColor: colors.onInkLine,
  },
});
