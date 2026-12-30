// Every exam question at a glance: answered in ink, unanswered on paper, flagged with a brass
// point, the current one ringed. Tapping a number goes there.
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Text, colors, haptics, layout, radius, space } from '@/ui';
import type { NavigatorItem } from '../model/exam';

const words = strings.assessments.exam;

export function stateLabel(item: NavigatorItem): string {
  const parts: string[] = [item.mark === 'answered' ? words.answeredState : words.unansweredState];
  if (item.flagged) parts.push(words.flaggedState);
  return words.navigatorItem(item.number, parts.join(', '));
}

export function QuestionNavigator({
  items,
  onGo,
}: {
  items: NavigatorItem[];
  onGo: (index: number) => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        {items.map((item, i) => {
          const answered = item.mark === 'answered';
          return (
            <Pressable
              key={item.questionId}
              testID={`nav-${item.number}`}
              onPress={() => {
                haptics.selection();
                onGo(i);
              }}
              accessibilityRole="button"
              accessibilityLabel={stateLabel(item)}
              accessibilityState={{ selected: item.current }}
              style={({ pressed }) => [
                styles.cell,
                answered ? styles.answered : styles.open,
                item.current && styles.current,
                pressed && styles.pressed,
              ]}
            >
              <Text variant="button" tone={answered ? 'onInk' : 'text'} tabular>
                {item.number}
              </Text>
              {item.flagged ? <View style={styles.flag} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View
        style={styles.legend}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Legend swatch={[styles.swatch, styles.answered]} label={words.legend.answered} />
        <Legend swatch={[styles.swatch, styles.open]} label={words.legend.unanswered} />
        <Legend swatch={[styles.legendFlag]} label={words.legend.flagged} />
      </View>
    </View>
  );
}

function Legend({ swatch, label }: { swatch: object[]; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={swatch} />
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
    </View>
  );
}

const CELL = 52;

const styles = StyleSheet.create({
  wrap: { gap: space(5) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3) },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.hairline,
  },
  answered: { backgroundColor: colors.action, borderColor: colors.action },
  open: { backgroundColor: colors.surface, borderColor: colors.line },
  current: { borderWidth: 2, borderColor: colors.sky },
  pressed: { opacity: 0.7 },
  flag: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: radius.round,
    backgroundColor: colors.brass,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space(4) },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  swatch: { width: 14, height: 14, borderRadius: 4, borderWidth: layout.hairline },
  legendFlag: { width: 8, height: 8, borderRadius: radius.round, backgroundColor: colors.brass },
});
