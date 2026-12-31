// A lesson row of the outline, with its state; and how a chapter's or a book's counts read.
import { StyleSheet, View } from 'react-native';
import { formatClock, formatPercent, formatWatched, wholeWatched } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Badge, Row, Text, space } from '@/ui';
import { countsLine, countsProgress, type ChapterCounts } from '../model/chapter';
import type { OutlineLesson } from '../model/outline';

/** "2 of 5 lessons done", "2 of 5 done, 5 of 15 ready" or "Coming Soon: 15 lessons". */
export function countsText(counts: ChapterCounts): string {
  const line = countsLine(counts);
  const words = strings.learn;
  if (line.kind === 'recaps') return words.recapsOnly;
  if (line.kind === 'soon') return words.allSoon(line.planned);
  if (line.kind === 'some_ready') return words.someReady(line.done, line.ready, line.planned);
  return words.sectionSubtitle(line.done, line.total);
}

/** The arc of a chapter or a book; none while every lesson in it is coming soon. */
export function CountsArc({ title, counts }: { title: string; counts: ChapterCounts }) {
  const progress = countsProgress(counts);
  if (progress === null) return null;
  return <Arc progress={progress} size={32} accessibilityLabel={strings.learn.sectionArc(title)} />;
}

/** What a lesson row says under its title. */
export function lessonLine(lesson: OutlineLesson): string {
  const words = strings.learn.lesson;
  if (lesson.state !== 'locked' && lesson.comingSoon) return words.comingSoon;
  switch (lesson.state) {
    case 'locked':
      return strings.learn.lockedLesson;
    case 'done':
      return lesson.gradePct === null
        ? words.done
        : words.doneWithGrade(formatPercent(lesson.gradePct));
    case 'in_progress':
      return lesson.lastPositionS > 0
        ? words.resumeAt(formatClock(lesson.lastPositionS))
        : words.watched(formatWatched(lesson.watchedPct));
    default:
      return words.notStarted;
  }
}

/** The chip of a chapter or lesson that tests ask about most (docs/adr/0183). */
export function ImportantBadge() {
  return (
    <View style={styles.important}>
      <Badge label={strings.learn.important} tone="brass" />
    </View>
  );
}

function LessonMark({ lesson }: { lesson: OutlineLesson }) {
  if (lesson.state === 'locked') return <Badge label={strings.learn.locked} />;
  // Quieter: no arc, a small label (docs/adr/0117).
  if (lesson.comingSoon) return <Badge label={strings.learn.lesson.comingSoon} />;
  if (lesson.state === 'done') return <Badge label={strings.learn.lesson.done} tone="success" />;
  return (
    <Arc
      progress={lesson.watchedPct / 100}
      size={32}
      accessibilityLabel={strings.learn.continue.arc}
      accessibilityValueNow={wholeWatched(lesson.watchedPct)}
      accessibilityValueText={formatWatched(lesson.watchedPct)}
    />
  );
}

export function LessonRow({
  lesson,
  index,
  onOpen,
  last,
}: {
  lesson: OutlineLesson;
  index: number;
  onOpen: (lessonId: string) => void;
  last: boolean;
}) {
  const line = lessonLine(lesson);
  const soon = lesson.comingSoon && lesson.state !== 'locked';
  return (
    <View style={styles.lesson}>
      <Text variant="label" tone="textMuted" tabular style={styles.number}>
        {index + 1}
      </Text>
      <View style={styles.row}>
        <Row
          title={lesson.title}
          subtitle={soon ? undefined : line}
          quiet={soon}
          badge={lesson.important ? <ImportantBadge /> : undefined}
          trailing={<LessonMark lesson={lesson} />}
          onPress={lesson.state === 'locked' || soon ? undefined : () => onOpen(lesson.id)}
          accessibilityLabel={[
            `${index + 1}. ${lesson.title}`,
            ...(lesson.important ? [strings.learn.important] : []),
            line,
          ].join(', ')}
          last={last}
          testID={`lesson-${lesson.id}`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lesson: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3) },
  important: { paddingVertical: space(1) },
  number: { width: 20, paddingTop: space(4) + 4 },
  row: { flex: 1 },
});
