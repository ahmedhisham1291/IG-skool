// The card of one step: what it is, where the tour stands, the checkbox, and Skip, Back and Next.
import { ScrollView, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Checkbox, Text, colors, elevation, layout, radius, space } from '@/ui';
import type { TourStep } from '../model/tours';

const words = strings.tour;

export interface TourCardProps {
  step: TourStep;
  number: number;
  total: number;
  never: boolean;
  onNever: () => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
}

export function TourCard(props: TourCardProps) {
  const { step, number, total } = props;
  const last = number === total;
  return (
    <View style={styles.card} testID="tour-card">
      <View style={styles.head}>
        <Text variant="caption" tone="textMuted" style={styles.flex} tabular>
          {words.step(number, total)}
        </Text>
        {last ? null : (
          <Button label={words.skip} variant="text" onPress={props.onSkip} testID="tour-skip" />
        )}
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.words}>
        <Text variant="heading">{step.title}</Text>
        <Text variant="body">{step.body}</Text>
      </ScrollView>
      <Checkbox
        label={words.never}
        checked={props.never}
        onToggle={props.onNever}
        testID="tour-never"
      />
      <View style={styles.actions}>
        {number > 1 ? (
          <View style={styles.flex}>
            <Button label={words.back} variant="secondary" onPress={props.onBack} />
          </View>
        ) : null}
        <View style={styles.flex}>
          <Button
            label={last ? words.done : words.next}
            onPress={props.onNext}
            testID="tour-next"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space(4),
    gap: space(3),
    maxHeight: '100%',
    ...elevation,
  },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: layout.tapTarget },
  flex: { flex: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  words: { gap: space(2) },
  actions: { flexDirection: 'row', gap: space(3) },
});
