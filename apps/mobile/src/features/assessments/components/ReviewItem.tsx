// One question after marking: the stem, the kid's answer against the right one, the solution.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Badge, Text, colors, layout, space } from '@/ui';
import type { ReviewQuestion } from '../model/types';
import { AnswerBox } from './AnswerBox';
import { ChoiceList } from './ChoiceList';
import { QuestionBody } from './QuestionBody';
import { SolutionCard, VerdictLine } from './SolutionCard';

const noop = () => undefined;

export function ReviewItem({
  question,
  number,
  total,
  last,
}: {
  question: ReviewQuestion;
  number: number;
  total: number;
  last: boolean;
}) {
  const words = strings.assessments.review;
  const answer = question.answer;
  return (
    <View style={[styles.item, !last && styles.divider]} testID={`review-${number}`}>
      <QuestionBody
        question={question}
        number={number}
        total={total}
        aside={
          <Badge
            tone={question.is_correct ? 'success' : 'danger'}
            label={question.is_correct ? words.right : words.wrongBadge}
          />
        }
      >
        {question.type === 'mcq' ? (
          <ChoiceList
            options={question.options ?? []}
            selected={answer && 'choice' in answer ? answer.choice : null}
            correct={question.correct_choice}
          />
        ) : answer && 'text' in answer ? (
          <AnswerBox
            text={answer.text}
            keyboard={false}
            onChangeText={noop}
            onUseKeypad={noop}
            verdict={question.is_correct ? 'right' : 'wrong'}
          />
        ) : (
          <Text variant="body" tone="textMuted">
            {strings.assessments.notAnswered}
          </Text>
        )}
      </QuestionBody>
      <VerdictLine
        isCorrect={question.is_correct}
        feedback={question.feedback}
        marksAwarded={question.marks_awarded}
        maxMarks={question.marks}
      />
      {question.solution_md ? (
        <SolutionCard solution={question.solution_md} figure={question.solution_figure} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { gap: space(4), paddingBottom: space(8) },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
});
