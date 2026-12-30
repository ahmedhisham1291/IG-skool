// "Master My Mistakes" (docs/adr/0160): a round of the questions the kid last got wrong, asked and
// marked like a quiz, then how many were put right. No grade changes.
import { isAppError, type PracticeDrawn, type ShownError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  PlayerError,
  PlayerHeader,
  PlayerLoading,
  QuestionImagesProvider,
  QuizView,
  assessmentRoutes,
  useQuestionRound,
} from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Arc, Button, EmptyState, Screen, Text, space } from '@/ui';
import { CircleCheck } from '@/ui/icons';
import { LessonLink } from '../components/LessonLink';
import { useMarkPractice, usePracticeRound } from '../hooks/usePractice';

const words = strings.practice;

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace(assessmentRoutes.home);
}

/** A question put right meanwhile, on another device or in a quiz, is refused as not found. */
function answerMessage(error: unknown): ShownError {
  if (isAppError(error) && error.code === 'not_found') {
    return showError(error, { message: words.gone });
  }
  return showError(error);
}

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
  const [finished, setFinished] = useState(false);
  const mark = useMarkPractice();
  const q = useQuestionRound(drawn.questions, [], mark, answerMessage);
  const asked = drawn.questions[q.number - 1];
  if (!q.question || !asked) return <PracticeEmptyView onClose={leave} />;
  if (finished) {
    return (
      <PracticeDoneView
        right={q.right}
        total={q.total}
        more={drawn.total > q.right}
        onAnother={onAnother}
        onClose={leave}
      />
    );
  }
  return (
    // Each question's picture is renewed through the attempt it was missed in.
    <QuestionImagesProvider
      key={asked.question_id}
      attemptId={asked.attempt_id}
      questions={[asked]}
    >
      <QuizView
        title={words.title}
        source={
          <LessonLink title={asked.lesson_title} onOpen={() => onOpenLesson(asked.lesson_id)} />
        }
        finishLabel={words.finish}
        question={q.question}
        number={q.number}
        total={q.total}
        answered={q.answered}
        draft={q.draft}
        result={q.result}
        keyboard={q.keyboard}
        onSelect={q.onSelect}
        onChangeText={q.onChangeText}
        onKey={q.onKey}
        onKeyboard={q.setKeyboard}
        onCheck={q.check}
        checking={q.checking}
        error={q.error}
        isLast={q.isLast}
        onNext={q.next}
        onFinish={() => setFinished(true)}
        onClose={leave}
      />
    </QuestionImagesProvider>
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
