// The ink card that leads a teacher screen: the average grade inside the arc, then two numbers.
import { StyleSheet, View } from 'react-native';
import { formatPercent, wholePercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Card, Text, space } from '@/ui';

export interface Stat {
  label: string;
  value: string;
}

export function SummaryPanel({ gradePct, stats }: { gradePct: number | null; stats: Stat[] }) {
  const words = strings.teaching.summary;
  return (
    <Card variant="ink" testID="teaching-summary">
      <View style={styles.row}>
        <Arc
          progress={gradePct === null ? 0 : gradePct / 100}
          size={124}
          onInk
          animate
          accessibilityLabel={words.averageGrade}
          accessibilityValueText={gradePct === null ? words.noGrade : formatPercent(gradePct)}
        >
          <Text variant="numeral" tone="onInk" tabular maxFontSizeMultiplier={1.2}>
            {gradePct === null ? '–' : wholePercent(gradePct)}
          </Text>
          <Text variant="caption" tone="onInkMuted" maxFontSizeMultiplier={1.2}>
            {gradePct === null ? words.noGrade : words.averageGrade}
          </Text>
        </Arc>
        <View style={styles.stats}>
          {stats.map((s) => (
            <View
              key={s.label}
              style={styles.stat}
              accessible
              accessibilityLabel={`${s.label}: ${s.value}`}
            >
              <Text variant="label" tone="onInkMuted">
                {s.label}
              </Text>
              <Text variant="heading" tone="onInk" tabular>
                {s.value}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space(6) },
  stats: { flex: 1, gap: space(4) },
  stat: { gap: space(0.5) },
});
