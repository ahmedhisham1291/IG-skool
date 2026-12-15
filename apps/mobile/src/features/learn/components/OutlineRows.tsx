// Rows of the outline: a section with its share of lessons done, and a lesson with its state.
import { StyleSheet, View } from 'react-native';
import { formatClock, formatPercent, formatWatched, wholeWatched } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Badge, Row, Text, space } from '@/ui';
import type { OutlineLesson, OutlineSection } from '../model/outline';

export function SectionRow({
  section,
  onOpen,
  last,
}: {
  section: OutlineSection;
  onOpen: (sectionId: string) => void;
  last: boolean;
}) {
  const words = strings.learn;
  if (section.locked) {
    return (
      <Row
        title={section.title}
        subtitle={words.lockedLesson}
        trailing={<Badge label={words.locked} />}
        onPress={() => onOpen(section.id)}
        last={last}
      />
    );
  }
  const total = Math.max(1, section.lessonsTotal);
  return (
    <Row
      title={section.title}
      value={words.sectionValue(section.lessonsCompleted, section.lessonsTotal)}
      trailing={
        <Arc
          progress={section.lessonsCompleted / total}
          size={32}
          accessibilityLabel={words.sectionArc(section.title)}
        />
      }
      onPress={() => onOpen(section.id)}
      last={last}
      testID={`section-${section.id}`}
    />
  );
}

/** What a lesson row says under its title. */
export function lessonLine(lesson: OutlineLesson): string {
  const words = strings.learn.lesson;
  switch (lesson.state) {
    case 'locked':
      return strings.learn.lockedLesson;
    case 'done':
      return lesson.bestExamPct === null
        ? words.done
        : words.doneWithGrade(formatPercent(lesson.bestExamPct));
    case 'in_progress':
      return lesson.lastPositionS > 0
        ? words.resumeAt(formatClock(lesson.lastPositionS))
        : words.watched(formatWatched(lesson.watchedPct));
    default:
      return words.notStarted;
  }
}

function LessonMark({ lesson }: { lesson: OutlineLesson }) {
  if (lesson.state === 'locked') return <Badge label={strings.learn.locked} />;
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
  return (
    <View style={styles.lesson}>
      <Text variant="label" tone="textMuted" tabular style={styles.number}>
        {index + 1}
      </Text>
      <View style={styles.row}>
        <Row
          title={lesson.title}
          subtitle={line}
          trailing={<LessonMark lesson={lesson} />}
          onPress={lesson.state === 'locked' ? undefined : () => onOpen(lesson.id)}
          accessibilityLabel={`${index + 1}. ${lesson.title}, ${line}`}
          last={last}
          testID={`lesson-${lesson.id}`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lesson: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3) },
  number: { width: 20, paddingTop: space(4) + 4 },
  row: { flex: 1 },
});
