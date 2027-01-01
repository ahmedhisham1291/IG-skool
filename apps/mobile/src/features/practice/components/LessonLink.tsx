// Above a question of the round: the lesson it comes from, one tap away; or only its name while kids
// cannot open that lesson yet (docs/adr/0192).
import { Pressable, StyleSheet } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, layout, space } from '@/ui';
import { BookOpen, ChevronRight } from '@/ui/icons';

export function LessonLink({ title, onOpen }: { title: string; onOpen?: () => void }) {
  const words = strings.practice;
  if (!onOpen)
    return (
      <Text variant="body" tone="textMuted" testID="practice-lesson-name">
        {words.lesson(title)}
      </Text>
    );
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={words.lesson(title)}
      accessibilityHint={words.lessonHint}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      testID="practice-lesson"
    >
      <Icon icon={BookOpen} tone="link" size={20} />
      <Text variant="body" tone="link" style={styles.text}>
        {words.lesson(title)}
      </Text>
      <Icon icon={ChevronRight} tone="link" size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    minHeight: layout.tapTarget,
  },
  text: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
