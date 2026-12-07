// One child on the family home: name, the lessons arc, average grade and last activity.
import type { KidSummaryRow } from '@ig-skool/shared';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Icon, Text, colors, layout, radius, space } from '@/ui';
import { activityLabel, kidName } from '../model/summary';

const words = strings.family.kidCard;

export interface KidCardProps {
  kid: KidSummaryRow;
  now: Date;
  onPress: () => void;
}

export function KidCard({ kid, now, onPress }: KidCardProps) {
  const name = kidName(kid);
  const share = kid.lessons_total === 0 ? 0 : kid.lessons_completed / kid.lessons_total;
  const lessons = words.lessons(kid.lessons_completed, kid.lessons_total);
  const grade =
    kid.avg_best_exam_pct === null
      ? words.noGrade
      : words.average(formatPercent(kid.avg_best_exam_pct));
  const activity = activityLabel(kid.last_activity_at, now);
  return (
    <Pressable
      testID={`kid-card-${kid.username}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${lessons}, ${grade}, ${activity}`}
      accessibilityHint={words.open(name)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Arc
        progress={share}
        size={64}
        accessibilityLabel={words.arc}
        accessibilityValueText={lessons}
      >
        <Text variant="label" tabular>
          {formatPercent(share * 100)}
        </Text>
      </Arc>
      <View style={styles.text}>
        <Text variant="heading">{name}</Text>
        <Text variant="body" tone="textMuted" tabular>
          {lessons}
        </Text>
        <Text variant="body" tone="textMuted" tabular>
          {grade}
        </Text>
        <Text variant="caption" tone="textMuted">
          {activity}
        </Text>
      </View>
      <Icon icon={ChevronRight} tone="textMuted" size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(4),
    padding: space(5),
    borderRadius: radius.card,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    minHeight: layout.tapTarget,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: space(0.5) },
});
