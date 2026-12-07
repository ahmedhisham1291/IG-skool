// One attempt in the history: what it was, when, which try, and its score or state.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { formatDayTime, formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Badge, Row } from '@/ui';
import { attemptMark, attemptTime } from '../model/summary';

export function attemptSubtitle(row: AttemptHistoryRow): string {
  const words = strings.progress;
  return [
    words.kind[row.kind],
    formatDayTime(attemptTime(row)),
    words.attemptOf(row.attempt_number, row.kind === 'exam' ? row.max_attempts : null),
  ].join(' · ');
}

export function AttemptRow({ row, last }: { row: AttemptHistoryRow; last: boolean }) {
  const words = strings.progress;
  const mark = attemptMark(row);
  const subtitle = attemptSubtitle(row);
  const title = row.lesson_title ?? row.assessment_title;
  if (mark.kind === 'percent') {
    return <Row title={title} subtitle={subtitle} value={formatPercent(mark.pct)} last={last} />;
  }
  if (mark.kind === 'late') {
    return (
      <Row
        title={title}
        subtitle={subtitle}
        trailing={<Badge label={words.late} tone="danger" />}
        accessibilityLabel={`${title}, ${subtitle}, ${words.late}. ${words.lateHint}`}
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
  return <Row title={title} subtitle={subtitle} last={last} />;
}
