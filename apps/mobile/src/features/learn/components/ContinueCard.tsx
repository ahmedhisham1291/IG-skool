// The ink card that leads the kid's home: the one lesson to open next, with its arc.
import { StyleSheet, View } from 'react-native';
import { formatClock } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Button, Card, Text, space } from '@/ui';
import type { ContinueTarget } from '../model/outline';

export interface ContinueCardProps {
  /** Null when every lesson is done. */
  target: ContinueTarget | null;
  onOpen: (lessonId: string) => void;
}

export function ContinueCard({ target, onOpen }: ContinueCardProps) {
  const words = strings.learn.continue;
  const title = target ? target.lessonTitle : words.allDoneTitle;
  const line = !target
    ? words.allDoneBody
    : target.mode === 'resume'
      ? words.resumeAt(formatClock(target.positionS))
      : words.next(target.sectionTitle);
  return (
    <Card variant="ink" testID="continue-card">
      <View style={styles.head}>
        <View style={styles.text}>
          <Text variant="heading" tone="onInk">
            {title}
          </Text>
          <Text variant="body" tone="onInkMuted">
            {line}
          </Text>
        </View>
        <Arc progress={target ? target.progress : 1} onInk accessibilityLabel={words.arc} />
      </View>
      {target ? (
        <Button
          label={target.mode === 'resume' ? words.resume : words.start}
          accessibilityHint={target.lessonTitle}
          onInk
          onPress={() => onOpen(target.lessonId)}
          testID="continue-button"
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space(4) },
  text: { flex: 1, gap: space(1) },
});
