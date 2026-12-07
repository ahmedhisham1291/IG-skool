// A child's quiz and exam attempts, newest first; a closed one opens its review. The row is the
// one the kid and the teacher see (progress feature), so an attempt reads the same everywhere.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { View } from 'react-native';
import { AttemptRow } from '@/features/progress';
import { strings } from '@/strings';
import { Button } from '@/ui';

const words = strings.family;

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
      {attempts.map((row, i) => (
        <AttemptRow
          key={row.attempt_id}
          row={row}
          onOpen={onOpen}
          last={i === attempts.length - 1 && !hasMore}
        />
      ))}
      {hasMore ? (
        <Button label={words.kid.more} variant="text" onPress={onMore} loading={loadingMore} />
      ) : null}
    </View>
  );
}
