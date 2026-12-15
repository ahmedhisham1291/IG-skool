// The ink card that leads "My progress": the average grade inside the arc, and lessons done.
import { StyleSheet, View } from 'react-native';
import { formatPercent, wholePercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Card, Text, space } from '@/ui';
import type { Summary } from '../model/summary';

export function SummaryCard({ summary }: { summary: Summary }) {
  const words = strings.progress;
  const grade = summary.gradePct;
  return (
    <Card variant="ink" testID="progress-summary">
      <View style={styles.row}>
        <Arc
          progress={grade === null ? 0 : grade / 100}
          size={132}
          onInk
          animate
          accessibilityLabel={words.gradeArc}
          accessibilityValueText={grade === null ? words.noGrade : formatPercent(grade)}
        >
          <Text variant="numeral" tone="onInk" tabular maxFontSizeMultiplier={1.2}>
            {grade === null ? '–' : wholePercent(grade)}
          </Text>
          <Text variant="caption" tone="onInkMuted" maxFontSizeMultiplier={1.2}>
            {grade === null ? words.noGrade : words.averageGrade}
          </Text>
        </Arc>
        <View style={styles.text}>
          <Text variant="label" tone="onInkMuted">
            {words.lessonsDone}
          </Text>
          <Text variant="title" tone="onInk" tabular>
            {words.lessonsValue(summary.lessonsCompleted, summary.lessonsTotal)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space(6) },
  text: { flex: 1, gap: space(1) },
});
