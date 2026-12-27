// A question: its number and marks, the stem, and the way to answer it.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Figure, MathView, RemoteImage, Text, space } from '@/ui';
import { useQuestionPicture } from '../hooks/useQuestionImages';
import type { AttemptQuestion } from '../model/types';

const words = strings.assessments;

export interface QuestionBodyProps {
  question: Pick<
    AttemptQuestion,
    | 'question_id'
    | 'stem_md'
    | 'marks'
    | 'calculator'
    | 'image_path'
    | 'image_url'
    | 'image_expires_at'
    | 'figure'
  >;
  number: number;
  total: number;
  /** Next to the number: the flag of an exam question. */
  aside?: ReactNode;
  children?: ReactNode;
}

export function QuestionBody({ question, number, total, aside, children }: QuestionBodyProps) {
  const picture = useQuestionPicture(question);
  return (
    <View style={styles.wrap}>
      <View style={styles.meta}>
        <View style={styles.metaText}>
          <Text variant="label" tone="textMuted" tabular>
            {words.questionOf(number, total)}
          </Text>
          <Text variant="caption" tone="textMuted">
            {words.facts(question.marks, question.calculator)}
          </Text>
        </View>
        {aside}
      </View>
      <MathView content={question.stem_md} testID="question-stem" />
      {picture ? (
        <RemoteImage
          uri={picture.uri}
          failed={picture.failed}
          onRefresh={picture.onRefresh}
          description={words.pictureOf(number)}
          testID="question-picture"
        />
      ) : null}
      {question.figure ? <Figure figure={question.figure} testID="question-figure" /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(6) },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  metaText: { flex: 1, gap: space(1) },
});
