// The training exams at the end of the kid's books (docs/adr/0183): one row for each exam, with
// its best result and the attempts left. There is no lesson to finish first.
import { View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Disclosure, Text } from '@/ui';
import type { OutlineBook } from '../model/outline';
import { UnitTestRow } from './UnitTestCard';

export function TrainingExams({
  book,
  open,
  onToggle,
  onOpenExam,
}: {
  book: OutlineBook;
  open: boolean;
  onToggle?: (key: string) => void;
  onOpenExam: (assessmentId: string) => void;
}) {
  const words = strings.learn.training;
  const exams = book.sections.flatMap((s) => (s.unitTest ? [s.unitTest] : []));
  const done = exams.filter((e) => e.bestPct !== null).length;
  if (exams.length === 0) return null;
  return (
    <Disclosure
      level="book"
      title={book.title}
      subtitle={words.done(done, exams.length)}
      trailing={<Arc progress={done / exams.length} size={32} accessibilityLabel={words.arc} />}
      open={open}
      onToggle={() => onToggle?.(book.key)}
      testID="training-exams"
    >
      <View>
        <Text variant="body" tone="textMuted">
          {words.about}
        </Text>
        {exams.map((exam, i) => (
          <UnitTestRow
            key={exam.id}
            test={exam}
            onOpen={onOpenExam}
            last={i === exams.length - 1}
          />
        ))}
      </View>
    </Disclosure>
  );
}
