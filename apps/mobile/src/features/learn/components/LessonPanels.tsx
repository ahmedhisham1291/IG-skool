// The four parts under the lesson video: notes, quiz, exam and files.
import { splitNotes, type ImageUrlResponse } from '@ig-skool/shared';
import { FileText, ListChecks, Timer } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { formatMinutes, formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Button, EmptyState, MathView, Notice, Row, Text, space } from '@/ui';
import { examStanding, type AssessmentInfo } from '../model/lesson';
import type { OutlineLesson } from '../model/outline';
import { LiveNotesPictures, NotesPictures, fixedLinks } from './NotesPictures';

type Stats = Pick<
  OutlineLesson,
  'bestQuizPct' | 'quizAttemptsSubmitted' | 'bestExamPct' | 'examAttemptsUsed'
> | null;

export function NotesPanel({
  lessonId,
  notes,
  pictures,
}: {
  lessonId: string;
  notes: string;
  /** Picture links already at hand (the gallery); otherwise image-url is asked. */
  pictures?: ImageUrlResponse;
}) {
  if (notes.trim() === '') {
    return (
      <EmptyState
        icon={FileText}
        title={strings.learn.noNotes.title}
        body={strings.learn.noNotes.body}
      />
    );
  }
  const segments = splitNotes(notes);
  if (segments.some((s) => s.t === 'image')) {
    return pictures ? (
      <NotesPictures segments={segments} links={fixedLinks(pictures)} />
    ) : (
      <LiveNotesPictures lessonId={lessonId} segments={segments} />
    );
  }
  return <MathView content={notes} testID="lesson-notes" />;
}

export function QuizPanel({
  quiz,
  stats,
  onStart,
}: {
  quiz: AssessmentInfo | null;
  stats: Stats;
  onStart: (id: string) => void;
}) {
  const words = strings.learn.quiz;
  if (!quiz)
    return <EmptyState icon={ListChecks} title={words.none.title} body={words.none.body} />;
  const best = stats?.bestQuizPct ?? null;
  return (
    <View style={styles.panel}>
      <Text variant="heading">{quiz.title}</Text>
      <View>
        <Row title={words.tries} value={words.unlimited} />
        <Row title={words.best} value={best === null ? words.notYet : formatPercent(best)} last />
      </View>
      <Text variant="body" tone="textMuted">
        {words.how}
      </Text>
      <Button
        label={(stats?.quizAttemptsSubmitted ?? 0) > 0 ? words.again : words.start}
        onPress={() => onStart(quiz.id)}
        testID="start-quiz"
      />
    </View>
  );
}

export function ExamPanel({
  exam,
  stats,
  onStart,
}: {
  exam: AssessmentInfo | null;
  stats: Stats;
  onStart: (id: string) => void;
}) {
  const words = strings.learn.exam;
  if (!exam) return <EmptyState icon={Timer} title={words.none.title} body={words.none.body} />;
  const standing = examStanding(exam, stats);
  const grade = stats?.bestExamPct ?? null;
  return (
    <View style={styles.panel}>
      <Text variant="heading">{exam.title}</Text>
      <View>
        <Row
          title={words.grade}
          value={grade === null ? words.noGrade : formatPercent(grade)}
          trailing={
            grade === null ? undefined : (
              <Arc progress={grade / 100} size={32} accessibilityLabel={words.grade} />
            )
          }
        />
        <Row
          title={words.timeLimit}
          value={exam.timeLimitS ? formatMinutes(exam.timeLimitS) : words.noLimit}
        />
        <Row
          title={words.attemptsLeft}
          value={
            standing.left === null || standing.max === null
              ? strings.learn.quiz.unlimited
              : words.attemptsValue(standing.left, standing.max)
          }
          last
        />
      </View>
      {standing.canStart ? (
        <>
          <Text variant="body" tone="textMuted">
            {words.how}
          </Text>
          <Button label={words.start} onPress={() => onStart(exam.id)} testID="start-exam" />
        </>
      ) : (
        <Notice message={words.usedAll} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space(4) },
});
