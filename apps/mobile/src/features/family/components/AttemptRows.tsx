// A child's quiz and exam attempts, newest first; a closed one opens its review.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { View } from 'react-native';
import { strings } from '@/strings';
import { Badge, Button, Row } from '@/ui';
import { attemptOutcome, attemptSubtitle, canReview } from '../model/progress';

const words = strings.family;

function Outcome({ row }: { row: AttemptHistoryRow }) {
  const outcome = attemptOutcome(row);
  if (outcome.kind === 'open') return <Badge label={words.attempt.inProgress} tone="info" />;
  if (outcome.kind === 'expired') return <Badge label={words.attempt.expired} />;
  return null;
}

export interface AttemptRowsProps {
  attempts: AttemptHistoryRow[];
  onOpen: (attemptId: string) => void;
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
}

export function AttemptRows({ attempts, onOpen, hasMore, loadingMore, onMore }: AttemptRowsProps) {
  return (
    <View>
      {attempts.map((row, i) => {
        const outcome = attemptOutcome(row);
        const open = canReview(row);
        return (
          <Row
            key={row.attempt_id}
            title={row.assessment_title}
            subtitle={attemptSubtitle(row)}
            value={outcome.kind === 'score' ? outcome.text : undefined}
            trailing={<Outcome row={row} />}
            onPress={open ? () => onOpen(row.attempt_id) : undefined}
            accessibilityHint={open ? words.attempt.review(row.assessment_title) : undefined}
            last={i === attempts.length - 1 && !hasMore}
          />
        );
      })}
      {hasMore ? (
        <Button label={words.kid.more} variant="text" onPress={onMore} loading={loadingMore} />
      ) : null}
    </View>
  );
}
