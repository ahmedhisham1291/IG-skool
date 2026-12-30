// The highlighted card on the kid's home that opens a round (docs/adr/0168). Without a mistake, or
// before the count is known, there is no card: it is an offer, never a reproach.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, layout, radius, space } from '@/ui';
import { ChevronRight, RotateCcw } from '@/ui/icons';
import { useMistakes } from '../hooks/usePractice';
import { practiceRoutes } from '../model/routes';

export function PracticeCardView({ count, onOpen }: { count: number; onOpen: () => void }) {
  if (count === 0) return null;
  const words = strings.practice;
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${words.title}, ${words.waiting(count)}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      testID="practice-card"
    >
      <View style={styles.disc}>
        <Icon icon={RotateCcw} tone="onLight" />
      </View>
      <View style={styles.text}>
        <Text variant="heading" accessibilityRole="text">
          {words.title}
        </Text>
        <Text variant="body">{words.waiting(count)}</Text>
      </View>
      <Icon icon={ChevronRight} size={20} />
    </Pressable>
  );
}

export function PracticeCard() {
  const router = useRouter();
  const mistakes = useMistakes();
  const count = (mistakes.data ?? []).reduce((sum, row) => sum + row.mistakes, 0);
  return <PracticeCardView count={count} onOpen={() => router.push(practiceRoutes.round)} />;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(4),
    padding: space(4),
    borderRadius: radius.card,
    borderWidth: layout.hairline,
    borderColor: colors.highlightLine,
    backgroundColor: colors.highlightSurface,
  },
  disc: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
  },
  text: { flex: 1, gap: space(0.5) },
  pressed: { opacity: 0.7 },
});
