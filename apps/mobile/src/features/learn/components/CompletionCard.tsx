// Where the lesson stands: the steps left, or the closed arc and the grade once it is complete.
// The arc closes once, over 600 ms, only when the lesson is completed during this visit.
import { COMPLETION_WATCHED_PCT } from '@ig-skool/shared';
import { Circle, CircleCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { formatPercent, formatWatched } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Card, Icon, Text, space } from '@/ui';
import type { CompletionSteps } from '../model/lesson';

export interface CompletionCardProps {
  steps: CompletionSteps;
  /** The lesson grade: the best quiz score (docs/adr/0112). */
  gradePct: number | null;
  /** Completed just now: draw the arc closing. */
  celebrate?: boolean;
}

function Step({ done, label }: { done: boolean; label: string }) {
  return (
    <View style={styles.step} accessible accessibilityLabel={label}>
      <Icon icon={done ? CircleCheck : Circle} tone={done ? 'success' : 'textMuted'} size={20} />
      <Text variant="body" tone={done ? 'text' : 'textMuted'} style={styles.flex}>
        {label}
      </Text>
    </View>
  );
}

export function CompletionCard({ steps, gradePct, celebrate = false }: CompletionCardProps) {
  const words = strings.learn.completion;
  if (steps.completed) {
    return (
      <Card testID="completion-done">
        <View style={styles.done}>
          <Arc progress={1} size={48} animate={celebrate} accessibilityLabel={words.arc} />
          <View style={styles.flex}>
            <Text variant="heading">{words.doneTitle}</Text>
            {gradePct !== null ? (
              <Text variant="body" tone="textMuted">
                {words.doneBody(formatPercent(gradePct))}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>
    );
  }
  if (!steps.video && !steps.quiz) return null;
  return (
    <Card testID="completion-steps">
      <Text variant="label" tone="textMuted">
        {words.todoTitle}
      </Text>
      {steps.video ? (
        <Step
          done={steps.video.done}
          label={
            steps.video.done
              ? words.videoDone
              : words.video(
                  formatWatched(steps.video.watchedPct),
                  formatPercent(COMPLETION_WATCHED_PCT),
                )
          }
        />
      ) : null}
      {steps.quiz ? (
        <Step done={steps.quiz.done} label={steps.quiz.done ? words.quizDone : words.quiz} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  done: { flexDirection: 'row', alignItems: 'center', gap: space(4) },
  flex: { flex: 1 },
  step: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
});
