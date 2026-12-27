// Feedback after an answer and the worked solution.
import { CircleCheck, CircleX } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import type { ClientFigure, MarkFeedback } from '@ig-skool/shared';
import { strings } from '@/strings';
import { Figure, Icon, MathView, Text, colors, layout, radius, space } from '@/ui';

export interface VerdictLineProps {
  isCorrect: boolean;
  feedback: MarkFeedback;
  marksAwarded: number;
  maxMarks: number;
}

/** "Correct" or what went wrong, with the marks. Announced to screen readers. */
export function VerdictLine({ isCorrect, feedback, marksAwarded, maxMarks }: VerdictLineProps) {
  const words = strings.assessments;
  return (
    <View
      style={[styles.verdict, isCorrect ? styles.right : styles.wrong]}
      accessibilityLiveRegion="polite"
      accessibilityRole={isCorrect ? undefined : 'alert'}
    >
      <Icon icon={isCorrect ? CircleCheck : CircleX} tone={isCorrect ? 'success' : 'danger'} />
      <Text variant="bodyLarge" style={styles.flex}>
        {words.feedback[feedback]}
      </Text>
      <Text variant="label" tone={isCorrect ? 'success' : 'danger'} tabular>
        {strings.assessments.review.mark(marksAwarded, maxMarks)}
      </Text>
    </View>
  );
}

export interface SolutionCardProps {
  /** Its words; a solution may be its figure alone. */
  solution?: string | undefined;
  /** The figure of the solution, when it has one. */
  figure?: ClientFigure | undefined;
}

/** The worked solution: nothing while the server sends neither words nor a figure. */
export function SolutionCard({ solution, figure }: SolutionCardProps) {
  if (!solution && !figure) return null;
  return (
    <View style={styles.card}>
      <Text variant="heading">{strings.assessments.solution}</Text>
      {figure ? <Figure figure={figure} framed={false} testID="solution-figure" /> : null}
      {solution ? <MathView content={solution} variant="body" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  verdict: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    borderRadius: radius.control,
    paddingHorizontal: space(4),
    paddingVertical: space(3),
  },
  right: { backgroundColor: colors.successSoft },
  wrong: { backgroundColor: colors.dangerSoft },
  flex: { flex: 1 },
  card: {
    gap: space(3),
    padding: space(5),
    borderRadius: radius.card,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
});
