// "Master My Mistakes" (docs/adr/0160): a round of the questions the kid last got wrong, asked and
// marked like a quiz, then how many were put right. No grade changes.
import { isAppError, type PracticeDrawn } from '@ig-skool/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PlayerError, PlayerHeader, PlayerLoading } from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Arc, Button, EmptyState, Screen, Text, space } from '@/ui';
import { CircleCheck } from '@/ui/icons';
import { QuestionRound } from '../components/QuestionRound';
import { useMarkPractice, usePracticeRound } from '../hooks/usePractice';
import { leave } from '../model/leave';

const words = strings.practice;

export interface PracticeScreenProps {
  /** The route opens the lesson: this feature does not know the lesson screens. */
  onOpenLesson: (lessonId: string) => void;
}

export function PracticeEmptyView({ onClose }: { onClose: () => void }) {
  return (
    <Screen testID="practice-empty">
      <PlayerHeader title={words.title} onClose={onClose} />
      <EmptyState
        icon={CircleCheck}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={words.done.back}
        onAction={onClose}
      />
    </Screen>
  );
}

export interface PracticeDoneProps {
  right: number;
  total: number;
  /** Mistakes are still open, so another round can be drawn. */
  more: boolean;
  onAnother: () => void;
  onClose: () => void;
}

export function PracticeDoneView({ right, total, more, onAnother, onClose }: PracticeDoneProps) {
  const done = words.done;
  return (
    <Screen
      testID="practice-done"
      footer={
        <>
          {more ? <Button label={done.another} onPress={onAnother} /> : null}
          <Button label={done.back} variant={more ? 'text' : 'primary'} onPress={onClose} />
        </>
      }
    >
      <PlayerHeader title={words.title} onClose={onClose} />
      <View style={styles.done}>
        <Arc progress={right / Math.max(1, total)} size={120} accessibilityLabel={done.arc} />
        <Text variant="title">{done.title(right, total)}</Text>
        <Text variant="body" tone="textMuted" style={styles.center}>
          {right === total ? done.allRight : done.someLeft}
        </Text>
      </View>
    </Screen>
  );
}

interface RoundProps extends PracticeScreenProps {
  drawn: PracticeDrawn;
  onAnother: () => void;
}

function Round({ drawn, onAnother, onOpenLesson }: RoundProps) {
  const [right, setRight] = useState<number | null>(null);
  const mark = useMarkPractice();
  const { questions } = drawn;
  if (right !== null) {
    return (
      <PracticeDoneView
        right={right}
        total={questions.length}
        more={drawn.total > right}
        onAnother={onAnother}
        onClose={leave}
      />
    );
  }
  return (
    <QuestionRound
      title={words.title}
      questions={questions}
      mark={mark}
      goneMessage={words.gone}
      helpedNote={words.helped}
      onFinish={(all, helped) => setRight(all - helped)}
      onClose={leave}
      onOpenLesson={onOpenLesson}
    />
  );
}

export function PracticeScreen({ onOpenLesson }: PracticeScreenProps) {
  const round = usePracticeRound();
  if (round.error && !round.isFetching) {
    return (
      <PlayerError
        title={words.title}
        onClose={leave}
        message={showError(round.error)}
        offline={isAppError(round.error) && round.error.code === 'network'}
        onRetry={() => void round.refetch()}
        retrying={false}
      />
    );
  }
  if (!round.data || round.isFetching) return <PlayerLoading title={words.title} onClose={leave} />;
  if (round.data.questions.length === 0) return <PracticeEmptyView onClose={leave} />;
  return (
    <Round
      key={round.dataUpdatedAt}
      drawn={round.data}
      onAnother={() => void round.refetch()}
      onOpenLesson={onOpenLesson}
    />
  );
}

const styles = StyleSheet.create({
  done: { alignItems: 'center', gap: space(4), paddingVertical: space(8) },
  center: { textAlign: 'center' },
});
