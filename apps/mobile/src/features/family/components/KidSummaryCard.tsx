// The ink card that leads a child's page: the lessons arc, the numbers, and the device code.
import type { KidSummaryRow } from '@ig-skool/shared';
import { KeyRound } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Button, Card, Text, TourTarget, colors, layout, space } from '@/ui';

const words = strings.family.kid;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="caption" tone="onInkMuted">
        {label}
      </Text>
      <Text variant="heading" tone="onInk" tabular>
        {value}
      </Text>
    </View>
  );
}

export function KidSummaryCard({
  kid,
  onDeviceCode,
}: {
  kid: KidSummaryRow;
  onDeviceCode: () => void;
}) {
  const share = kid.lessons_total === 0 ? 0 : kid.lessons_completed / kid.lessons_total;
  const lessons = words.lessons(kid.lessons_completed, kid.lessons_total);
  return (
    <Card variant="ink" testID="kid-summary">
      <View style={styles.top}>
        <Arc
          progress={share}
          size={96}
          onInk
          animate
          accessibilityLabel={words.arc}
          accessibilityValueText={lessons}
        >
          <Text variant="heading" tone="onInk" tabular>
            {formatPercent(share * 100)}
          </Text>
        </Arc>
        <View style={styles.facts}>
          <Fact label={words.lessonsLabel} value={lessons} />
          <View style={styles.rule} />
          <Fact
            label={words.averageLabel}
            value={
              kid.avg_best_exam_pct === null ? words.noGrade : formatPercent(kid.avg_best_exam_pct)
            }
          />
        </View>
      </View>
      <TourTarget id="kid.code">
        <Button
          label={words.deviceCode}
          icon={KeyRound}
          onInk
          onPress={onDeviceCode}
          style={styles.button}
        />
      </TourTarget>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space(6) },
  facts: { flex: 1, gap: space(3) },
  fact: { gap: space(0.5) },
  rule: { height: layout.hairline, backgroundColor: colors.onInkLine },
  button: { marginTop: space(3) },
});
