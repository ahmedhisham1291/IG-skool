// The parts under the lesson video: notes, common mistakes and quiz (docs/adr/0112); the lab and
// the files come through their slots.
import {
  cardParts,
  isStyledCard,
  type CardKind,
  splitNotes,
  type ImageUrlResponse,
  type LessonMistake,
} from '@ig-skool/shared';
import { AlertTriangle, FileText, ListChecks } from '@/ui/icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Button, EmptyState, MathView, Row, Text, colors, radius, space } from '@/ui';
import type { AssessmentInfo } from '../model/lesson';
import type { OutlineLesson } from '../model/outline';
import { NotesCard } from './NotesCard';
import { LiveNotesPictures, NotesPictures, fixedLinks } from './NotesPictures';

type Stats = Pick<OutlineLesson, 'bestQuizPct' | 'quizAttemptsSubmitted'> | null;

export function NotesPanel({
  lessonId,
  kind,
  notes,
  pictures,
}: {
  lessonId: string;
  /** The lesson's kind: a recap's card draws its Remember plain (docs/adr/0112). */
  kind: CardKind;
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
  // A revision card: its formula box and its warning card (docs/adr/0112); other notes as ever.
  const parts = cardParts(notes, kind);
  if (isStyledCard(parts)) {
    return (
      <NotesCard
        parts={parts}
        render={(md, key) => (
          <NotesBody key={key} lessonId={lessonId} notes={md} pictures={pictures} />
        )}
      />
    );
  }
  return <NotesBody lessonId={lessonId} notes={notes} pictures={pictures} testID="lesson-notes" />;
}

/** Notes text, with the lesson's own pictures where the notes name them. */
function NotesBody({
  lessonId,
  notes,
  pictures,
  testID,
}: {
  lessonId: string;
  notes: string;
  pictures?: ImageUrlResponse;
  testID?: string;
}) {
  const segments = splitNotes(notes);
  if (segments.some((s) => s.t === 'image')) {
    return pictures ? (
      <NotesPictures segments={segments} links={fixedLinks(pictures)} />
    ) : (
      <LiveNotesPictures lessonId={lessonId} segments={segments} />
    );
  }
  return <MathView content={notes} testID={testID} />;
}

export function QuizPanel({
  quiz,
  stats,
  fresh,
  onStart,
  before,
}: {
  quiz: AssessmentInfo | null;
  stats: Stats;
  /** The quiz draws new questions on each try (the server's list, adr 0115); false until known. */
  fresh: boolean;
  onStart: (id: string) => void;
  /** What to do first: the lab. */
  before?: ReactNode;
}) {
  const words = strings.learn.quiz;
  if (!quiz)
    return <EmptyState icon={ListChecks} title={words.none.title} body={words.none.body} />;
  const best = stats?.bestQuizPct ?? null;
  return (
    <View style={styles.panel}>
      <Text variant="heading">{quiz.title}</Text>
      {before}
      <View>
        <Row title={words.tries} value={words.unlimited} />
        <Row title={words.best} value={best === null ? words.notYet : formatPercent(best)} last />
      </View>
      <Text variant="body" tone="textMuted">
        {words.how}
      </Text>
      {fresh ? (
        <Text variant="body" tone="textMuted">
          {words.fresh}
        </Text>
      ) : null}
      <Button
        label={(stats?.quizAttemptsSubmitted ?? 0) > 0 ? words.again : words.start}
        onPress={() => onStart(quiz.id)}
        testID="start-quiz"
      />
    </View>
  );
}

/** A lesson's common mistakes: each the wrong working, why, and the right working. */
export function MistakesPanel({ mistakes }: { mistakes: readonly LessonMistake[] }) {
  const words = strings.learn.mistakes;
  if (mistakes.length === 0)
    return <EmptyState icon={AlertTriangle} title={words.none.title} body={words.none.body} />;
  return (
    <View style={styles.panel} testID="lesson-mistakes">
      {mistakes.map((m, i) => (
        <View key={i} style={styles.mistake}>
          <Text variant="heading">{words.item(i + 1)}</Text>
          <Text variant="label" tone="danger">
            {words.wrong}
          </Text>
          <MathView content={m.wrong_md} />
          <Text variant="label" tone="textMuted">
            {words.why}
          </Text>
          <MathView content={m.why_md} />
          <Text variant="label" tone="success">
            {words.right}
          </Text>
          <MathView content={m.right_md} />
        </View>
      ))}
    </View>
  );
}

/** A recap item: what it covers, and that it is for review only. */
export function RecapPanel({
  covers,
  onOpenLesson,
}: {
  covers: readonly { id: string; title: string }[];
  onOpenLesson: (id: string) => void;
}) {
  const words = strings.learn.recap;
  return (
    <View style={styles.panel}>
      <Text variant="body" tone="textMuted">
        {words.optional}
      </Text>
      {covers.length > 0 ? (
        <View>
          <Text variant="label" tone="textMuted">
            {words.coversHeading}
          </Text>
          {covers.map((c, i) => (
            <Row
              key={c.id}
              title={c.title}
              onPress={() => onOpenLesson(c.id)}
              last={i === covers.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space(4) },
  mistake: {
    gap: space(2),
    padding: space(4),
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
    backgroundColor: colors.surface,
    borderRadius: radius.control,
  },
});
