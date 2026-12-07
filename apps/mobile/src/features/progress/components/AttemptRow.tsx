// One attempt in the history: what it was, when, which try, and its score or state.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { formatDayTime, formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Badge, Row } from '@/ui';
import { attemptMark, attemptTime } from '../model/summary';

/** Two short lines: "Exam, attempt 2 of 2" and "2 Dec, 19:02". Short enough beside a badge. */
export function attemptSubtitle(row: AttemptHistoryRow): [string, string] {
  const words = strings.progress;
  const max = row.kind === 'exam' ? row.max_attempts : null;
  return [
    words.attemptLine(words.kind[row.kind], row.attempt_number, max),
    formatDayTime(attemptTime(row)),
  ];
}

export interface AttemptRowProps {
  row: AttemptHistoryRow;
  last: boolean;
  /** Opens the review of a closed attempt; open attempts are not pressable. */
  onOpen?: (attemptId: string) => void;
}

export function AttemptRow({ row, last, onOpen }: AttemptRowProps) {
  const words = strings.progress;
  const mark = attemptMark(row);
  const subtitle = attemptSubtitle(row);
  const title = row.lesson_title ?? row.assessment_title;
  const onPress = onOpen && mark.kind !== 'open' ? () => onOpen(row.attempt_id) : undefined;
  const hint = onPress ? words.reviewHint : undefined;
  if (mark.kind === 'percent') {
    return (
      <Row
        title={title}
        subtitle={subtitle}
        value={formatPercent(mark.pct)}
        onPress={onPress}
        accessibilityHint={hint}
        last={last}
      />
    );
  }
  if (mark.kind === 'late') {
    return (
      <Row
        title={title}
        subtitle={subtitle}
        trailing={<Badge label={words.late} tone="danger" />}
        accessibilityLabel={`${title}, ${subtitle.join(', ')}, ${words.late}. ${words.lateHint}`}
        accessibilityHint={hint}
        onPress={onPress}
        last={last}
      />
    );
  }
  if (mark.kind === 'open') {
    return (
      <Row
        title={title}
        subtitle={subtitle}
        trailing={<Badge label={words.open} tone="info" />}
        last={last}
      />
    );
  }
  return (
    <Row title={title} subtitle={subtitle} onPress={onPress} accessibilityHint={hint} last={last} />
  );
}
