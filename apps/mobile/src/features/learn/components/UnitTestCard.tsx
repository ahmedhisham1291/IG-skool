// The end-of-unit test after a section's lessons (W66c, docs/adr/0067): its state, best result and
// attempts left. It opens the exam screens of the assessments feature.
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Badge, HighlightCard, Row } from '@/ui';
import { ClipboardCheck } from '@/ui/icons';
import type { OutlineUnitTest } from '../model/unitTest';

/** What the unit test row says under its title. */
export function unitTestLine(test: OutlineUnitTest): string {
  const words = strings.learn.unitTest;
  const parts: string[] = [];
  if (test.state === 'locked') return strings.learn.lockedLesson;
  if (test.state === 'in_progress') return words.inProgress;
  if (test.bestPct !== null) parts.push(words.best(formatPercent(test.bestPct)));
  // Locked again by a lesson published after the test was taken: the grade stays (adr 0078).
  if (test.state === 'lessons_left')
    return words.line([...parts, words.lessonsDone(test.lessonsDone, test.lessonsTotal)]);
  else if (test.state === 'not_started') parts.push(words.notStarted);
  if (test.state === 'no_attempts_left') parts.push(words.noAttemptsLeft);
  else if (test.attemptsLeft !== null) parts.push(words.attemptsLeft(test.attemptsLeft));
  if (test.state === 'not_started' && test.timeLimitS !== null)
    parts.push(words.minutes(Math.round(test.timeLimitS / 60)));
  return words.line(parts);
}

/** The test does not open: no plan, or lessons of the unit left (W81). */
function closed(test: OutlineUnitTest): boolean {
  return test.state === 'locked' || test.state === 'lessons_left';
}

function Mark({ test }: { test: OutlineUnitTest }) {
  if (test.state === 'locked') return <Badge label={strings.learn.locked} />;
  if (test.bestPct !== null)
    return <Arc progress={test.bestPct / 100} size={32} accessibilityLabel={test.title} />;
  if (test.state === 'lessons_left')
    return (
      <Arc
        progress={test.lessonsTotal > 0 ? test.lessonsDone / test.lessonsTotal : 0}
        size={32}
        accessibilityLabel={strings.learn.unitTest.lessonsDone(test.lessonsDone, test.lessonsTotal)}
      />
    );
  return null;
}

/** The chapter's exam, highlighted in brass; coming soon while the chapter has none to show. */
export function UnitTestCard({
  test,
  onOpen,
}: {
  test: OutlineUnitTest | null;
  onOpen: (assessmentId: string) => void;
}) {
  const words = strings.learn;
  return (
    <HighlightCard
      icon={ClipboardCheck}
      tone="brass"
      title={words.unitTest.heading}
      subtitle={test ? unitTestLine(test) : words.lesson.comingSoon}
      trailing={test ? <Mark test={test} /> : undefined}
      onPress={!test || closed(test) ? undefined : () => onOpen(test.id)}
      testID={test ? `unit-test-${test.id}` : 'unit-test-soon'}
    />
  );
}

/** One training exam in the list of them (docs/adr/0183), under its own title. */
export function UnitTestRow({
  test,
  onOpen,
  last,
}: {
  test: OutlineUnitTest;
  onOpen: (assessmentId: string) => void;
  last: boolean;
}) {
  const line = unitTestLine(test);
  return (
    <Row
      title={test.title}
      subtitle={line}
      trailing={<Mark test={test} />}
      onPress={closed(test) ? undefined : () => onOpen(test.id)}
      accessibilityLabel={`${test.title}, ${line}`}
      last={last}
      testID={`unit-test-${test.id}`}
    />
  );
}
