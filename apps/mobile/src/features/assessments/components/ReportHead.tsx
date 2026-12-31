// The first page of an exam report: whose it is, the grade, the numbers, and each mistake.
import { StyleSheet, View } from 'react-native';
import { formatFullDay, formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Card, Row, Text, space } from '@/ui';
import { gradeShare, type ResultSummary } from '../model/results';
import type { ReviewQuestion } from '../model/types';

export interface ReportHeadProps {
  title: string;
  /** The child's name; left out while it is not known. */
  student?: string;
  /** When the exam was handed in. */
  date: string;
  summary: ResultSummary;
  questions: ReviewQuestion[];
  /** Shows the question at this place in `questions`. */
  onOpenQuestion: (index: number) => void;
}

export function ReportHead(props: ReportHeadProps) {
  const { title, student, date, summary, questions, onOpenQuestion } = props;
  const words = strings.assessments;
  const percent = summary.percent === null ? '–' : formatPercent(summary.percent);
  const wrong = questions.flatMap((q, index) => (q.is_correct ? [] : [{ q, index }]));
  return (
    <View style={styles.page} testID="report-head">
      <Card>
        <View style={styles.top}>
          <View style={styles.flex}>
            <Text variant="heading">{title}</Text>
          </View>
          <Arc
            size={88}
            progress={gradeShare(summary)}
            accessibilityLabel={words.results.grade}
            accessibilityValueText={percent}
          >
            <Text variant="heading" tabular>
              {percent}
            </Text>
          </Arc>
        </View>
        <View>
          {student ? <Row title={words.report.student} value={student} /> : null}
          <Row title={words.report.date} value={formatFullDay(date)} />
          <Row
            title={words.results.marks}
            value={words.results.score(summary.score, summary.maxScore)}
          />
          <Row
            title={words.results.questions}
            value={words.results.correct(summary.correct, summary.total)}
            last={summary.durationS === null}
          />
          {summary.durationS !== null ? (
            <Row
              title={words.results.time}
              value={words.results.duration(summary.durationS)}
              last
            />
          ) : null}
        </View>
      </Card>
      <View>
        <Text variant="heading">{words.report.mistakes}</Text>
        {wrong.length === 0 ? (
          <Text variant="body" tone="textMuted">
            {words.report.noMistakes}
          </Text>
        ) : (
          wrong.map(({ q, index }, i) => (
            <Row
              key={q.question_id}
              title={words.report.mistake(index + 1, q.lesson?.title ?? null)}
              subtitle={words.feedback[q.feedback]}
              value={words.review.mark(q.marks_awarded, q.marks)}
              accessibilityHint={words.report.mistakeHint}
              onPress={() => onOpenQuestion(index)}
              last={i === wrong.length - 1}
              testID={`report-mistake-${index + 1}`}
            />
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: space(6) },
  top: { flexDirection: 'row', alignItems: 'center', gap: space(4) },
  flex: { flex: 1 },
});
