// A question: its number and marks, the stem, and the way to answer it.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { MathView, Text, space } from '@/ui';
import type { AttemptQuestion } from '../model/types';

const words = strings.assessments;

export interface QuestionBodyProps {
  question: Pick<AttemptQuestion, 'stem_md' | 'marks' | 'calculator'>;
  number: number;
  total: number;
  /** Next to the number: the flag of an exam question. */
  aside?: ReactNode;
  children?: ReactNode;
}

export function QuestionBody({ question, number, total, aside, children }: QuestionBodyProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.meta}>
        <View style={styles.metaText}>
          <Text variant="label" tone="textMuted" tabular>
            {words.questionOf(number, total)}
          </Text>
          <View style={styles.facts}>
            <Text variant="caption" tone="textMuted">
              {words.marks(question.marks)}
            </Text>
            <Text variant="caption" tone="textMuted">
              ·
            </Text>
            <Text variant="caption" tone="textMuted">
              {question.calculator ? words.calculator : words.noCalculator}
            </Text>
          </View>
        </View>
        {aside}
      </View>
      <MathView content={question.stem_md} testID="question-stem" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(6) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  metaText: { flex: 1, gap: space(1) },
  facts: { flexDirection: 'row', alignItems: 'center', gap: space(1.5) },
});
