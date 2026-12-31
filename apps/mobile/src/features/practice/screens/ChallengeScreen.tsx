// The daily challenge (docs/adr/0172): what is left of today's five questions, then the result.
import { isAppError, type ChallengeDrawn } from '@ig-skool/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PlayerError, PlayerHeader, PlayerLoading } from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Arc, Button, EmptyState, Screen, Text, space } from '@/ui';
import { BookOpen } from '@/ui/icons';
import { QuestionRound } from '../components/QuestionRound';
import { useChallengeQuestions, useMarkChallenge } from '../hooks/useChallenge';
import { leave } from '../model/leave';

const words = strings.challenge;

export interface ChallengeScreenProps {
  onOpenLesson: (lessonId: string) => void;
}

export function ChallengeEmptyView({ onClose }: { onClose: () => void }) {
  return (
    <Screen testID="challenge-empty">
      <PlayerHeader title={words.title} onClose={onClose} />
      <EmptyState
        icon={BookOpen}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={strings.practice.done.back}
        onAction={onClose}
      />
    </Screen>
  );
}

export function ChallengeDoneView(props: { right: number; total: number; onClose: () => void }) {
  return (
    <Screen
      testID="challenge-done"
      footer={<Button label={strings.practice.done.back} onPress={props.onClose} />}
    >
      <PlayerHeader title={words.title} onClose={props.onClose} />
      <View style={styles.done}>
        <Arc
          progress={props.right / Math.max(1, props.total)}
          size={120}
          animate
          accessibilityLabel={words.arc}
        />
        <Text variant="title">{words.result(props.right, props.total)}</Text>
        <Text variant="body" tone="textMuted" align="center">
          {words.comeBack}
        </Text>
      </View>
    </Screen>
  );
}

function Challenge({ drawn, onOpenLesson }: ChallengeScreenProps & { drawn: ChallengeDrawn }) {
  const [right, setRight] = useState<number | null>(drawn.questions.length === 0 ? 0 : null);
  const mark = useMarkChallenge();
  if (right !== null)
    return <ChallengeDoneView right={drawn.right + right} total={drawn.total} onClose={leave} />;
  return (
    <QuestionRound
      title={words.title}
      questions={drawn.questions}
      mark={mark}
      goneMessage={words.gone}
      onFinish={(all) => setRight(all)}
      onClose={leave}
      onOpenLesson={onOpenLesson}
    />
  );
}

export function ChallengeScreen({ onOpenLesson }: ChallengeScreenProps) {
  const challenge = useChallengeQuestions();
  if (challenge.error && !challenge.isFetching) {
    return (
      <PlayerError
        title={words.title}
        onClose={leave}
        message={showError(challenge.error)}
        offline={isAppError(challenge.error) && challenge.error.code === 'network'}
        onRetry={() => void challenge.refetch()}
        retrying={false}
      />
    );
  }
  if (!challenge.data || challenge.isFetching)
    return <PlayerLoading title={words.title} onClose={leave} />;
  if (challenge.data.total === 0) return <ChallengeEmptyView onClose={leave} />;
  return <Challenge drawn={challenge.data} onOpenLesson={onOpenLesson} />;
}

const styles = StyleSheet.create({
  done: { alignItems: 'center', gap: space(4), paddingVertical: space(8) },
});
