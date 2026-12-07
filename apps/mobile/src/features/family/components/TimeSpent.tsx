// "Time spent" under a child's summary: the total, then what it is made of. Quizzes are not
// timed, and the line says so (W23: only data the app already keeps, no new tracking).
import type { KidTimeSpentRow } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { SkeletonText, Text, colors, layout, space } from '@/ui';
import { timeSpentText } from '../model/timeSpent';

const words = strings.family.timeSpent;

export function TimeSpent({ state }: { state: ViewState<KidTimeSpentRow> }) {
  if (state.status === 'loading') {
    return (
      <View style={styles.row} accessibilityLabel={strings.kit.loading}>
        <SkeletonText lines={2} />
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View style={styles.row}>
        <Text variant="body" tone="textMuted">
          {words.failed}
        </Text>
      </View>
    );
  }
  const text = timeSpentText(state.data);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={[words.label, text.total, text.detail].filter(Boolean).join(', ')}
      testID="time-spent"
    >
      <View style={styles.top}>
        <Text variant="label" tone="textMuted">
          {words.label}
        </Text>
        <Text variant="heading" tabular>
          {text.total}
        </Text>
      </View>
      {text.detail ? (
        <Text variant="body" tone="textMuted">
          {text.detail}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: space(1),
    paddingVertical: layout.rowPadding,
    borderBottomWidth: layout.hairline,
    borderBottomColor: colors.line,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space(3),
  },
});
