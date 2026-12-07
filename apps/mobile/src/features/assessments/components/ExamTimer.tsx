// The exam timer: a sky arc that empties as time runs, danger in the last minute.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Text, space } from '@/ui';
import { formatClock, timeLeftShare, timerTone } from '../model/clock';

export function ExamTimer({ leftMs, totalMs }: { leftMs: number; totalMs: number }) {
  const clock = formatClock(leftMs);
  const tone = timerTone(leftMs);
  return (
    <View style={styles.wrap}>
      <Text
        variant="button"
        tone={tone === 'danger' ? 'danger' : 'text'}
        tabular
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {clock}
      </Text>
      <Arc
        size={36}
        tone={tone}
        progress={timeLeftShare(leftMs, totalMs)}
        accessibilityLabel={strings.assessments.exam.timer}
        accessibilityValueText={strings.assessments.exam.timerValue(clock)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
});
