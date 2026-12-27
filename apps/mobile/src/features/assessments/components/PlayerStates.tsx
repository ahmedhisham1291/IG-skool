// Loading and failure of a player screen, in the shape of a question.
import { StyleSheet, View } from 'react-native';
import {
  ErrorState,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  space,
  type ErrorWords,
} from '@/ui';
import { PlayerHeader } from './PlayerHeader';

export function PlayerLoading({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <Screen testID="player-loading">
      <PlayerHeader
        title={title}
        onClose={onClose}
        trailing={<Skeleton width={36} height={36} round />}
      />
      <SkeletonGroup>
        <Skeleton width="40%" height={14} />
        <View style={styles.gap} />
        <SkeletonText lines={3} />
        <View style={styles.gap} />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={56} radius={14} />
        ))}
      </SkeletonGroup>
    </Screen>
  );
}

export function PlayerError({
  title,
  onClose,
  message,
  offline,
  onRetry,
  retrying,
}: {
  title: string;
  onClose: () => void;
  message: ErrorWords;
  offline: boolean;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <Screen testID="player-error">
      <PlayerHeader title={title} onClose={onClose} />
      <ErrorState message={message} offline={offline} onRetry={onRetry} retrying={retrying} />
    </Screen>
  );
}

const styles = StyleSheet.create({ gap: { height: space(3) } });
