// The grade of every attempt at an exam so far (docs/adr/0192), on the exam's first page. A press
// opens the results of that attempt.
import { View } from 'react-native';
import { formatDayTime, formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Badge, Row, Text } from '@/ui';
import type { AttemptGrade } from '../model/types';

const words = strings.assessments.exam.grades;

export function AttemptGrades({
  grades,
  onOpen,
}: {
  grades: readonly AttemptGrade[];
  onOpen: (attemptId: string) => void;
}) {
  if (grades.length === 0) return null;
  return (
    <View testID="exam-grades">
      <Text variant="heading">{words.title}</Text>
      {grades.map((g, i) => (
        <Row
          key={g.attemptId}
          title={words.attempt(g.number)}
          subtitle={formatDayTime(g.at)}
          value={g.late || g.percent === null ? undefined : formatPercent(g.percent)}
          trailing={g.late ? <Badge label={strings.progress.late} tone="danger" /> : undefined}
          onPress={() => onOpen(g.attemptId)}
          accessibilityHint={words.hint}
          last={i === grades.length - 1}
        />
      ))}
    </View>
  );
}
