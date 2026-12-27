import { isAppError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { Send, TimerOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Button, Icon, Notice, Screen, Text, colors, radius, space, type ErrorWords } from '@/ui';
import { PlayerError, PlayerLoading } from '../components/PlayerStates';
import {
  useExamIntro,
  useSavedExam,
  useStartAttempt,
  type StartedAttempt,
} from '../hooks/useAttempts';
import { useFreshQuestions } from '../hooks/useFreshQuestions';
import { QuestionImagesProvider } from '../hooks/useQuestionImages';
import { useExamPlayer, type SubmitPhase } from '../hooks/useExamPlayer';
import type { SavedExam } from '../model/exam';
import { leave } from '../hooks/useLeave';
import { assessmentRoutes } from '../model/routes';
import { ExamIntroView } from './ExamIntroView';
import { ExamView } from './ExamView';

const words = strings.assessments.exam;

export interface ExamSubmitViewProps {
  phase: Exclude<SubmitPhase, 'running'>;
  error: ErrorWords | null;
  /** The server refused the answers for good: nothing is kept on the phone. */
  refused: boolean;
  onRetry: () => void;
  onBack: () => void;
}

/** While the answers are sent: by the kid, by the timer, or after a failed send. */
export function ExamSubmitView({ phase, error, refused, onRetry, onBack }: ExamSubmitViewProps) {
  const timeUp = phase === 'timeUp';
  return (
    <Screen
      testID="exam-submit"
      onBack={phase === 'failed' ? onBack : undefined}
      footer={
        <Button
          label={words.retrySubmit}
          onPress={onRetry}
          loading={phase !== 'failed'}
          accessibilityHint={phase === 'failed' ? undefined : words.submittingBody}
        />
      }
    >
      <View style={styles.center} accessibilityLiveRegion="polite">
        <View style={styles.ring}>
          <Icon icon={timeUp ? TimerOff : Send} tone={timeUp ? 'danger' : 'text'} size={32} />
        </View>
        <Text variant="title" align="center">
          {refused ? words.refusedTitle : timeUp ? words.timeUp : words.submittingTitle}
        </Text>
        <Text variant="bodyLarge" tone="textMuted" align="center">
          {refused ? words.refusedBody : words.submittingBody}
        </Text>
      </View>
      {phase === 'failed' ? <Notice tone="danger" message={error ?? words.submitFailed} /> : null}
    </Screen>
  );
}

function ExamSession({ data, saved }: { data: StartedAttempt; saved: SavedExam | null }) {
  const e = useExamPlayer(data, saved);
  if (e.phase !== 'running') {
    const failure = e.submitError ? showError(e.submitError) : null;
    const message =
      failure && !e.refused
        ? { ...failure, message: `${failure.message} ${words.submitFailed}` }
        : (failure ?? words.submitFailed);
    return (
      <ExamSubmitView
        phase={e.phase}
        error={e.phase === 'failed' ? message : null}
        refused={e.refused}
        onRetry={e.send}
        onBack={leave}
      />
    );
  }
  return (
    <QuestionImagesProvider attemptId={data.attempt.id} questions={data.questions}>
      <ExamView
        title={data.attempt.title}
        questions={e.questions}
        state={e.state}
        draft={e.draft}
        leftMs={e.leftMs}
        totalMs={e.totalMs}
        keyboard={e.keyboard}
        sheet={e.sheet}
        onSheet={e.setSheet}
        onKeyboard={e.setKeyboard}
        onSelect={e.onSelect}
        onChangeText={e.onChangeText}
        onKey={e.onKey}
        onToggleFlag={e.toggleFlag}
        onGo={e.go}
        onNext={e.next}
        onPrevious={e.previous}
        onSubmit={e.send}
        onClose={leave}
      />
    </QuestionImagesProvider>
  );
}

/**
 * The exam start screen, then the exam. Only the kid's press of Start may open a new attempt:
 * every other call is sent with `resumeOnly`, and an open attempt is resumed by itself only from
 * an intro read after the screen opened. When the server has nothing to resume, the intro is read
 * again and shows Start or that no attempts are left (docs/adr/0054).
 */
export function ExamScreen({ assessmentId }: { assessmentId: string }) {
  const intro = useExamIntro(assessmentId);
  const fresh = useFreshQuestions(assessmentId);
  const [pressed, setPressed] = useState<'start' | 'resume' | null>(null);
  const resumeOnly = pressed !== 'start';
  const action = intro.data?.action;
  // Its answer is kept (never stale), so a refused resume is not sent again by itself.
  const start = useStartAttempt(assessmentId, {
    enabled: pressed !== null || (action === 'resume' && intro.isFetchedAfterMount),
    resumeOnly,
  });
  // A resume the server refused answers null, after the intro has been read again.
  const refused = resumeOnly && start.data === null;
  const saved = useSavedExam(start.data?.attempt.id);

  // Once the exam runs, nothing a refresh of the intro answers may replace it (docs/adr/0055).
  if (start.data && saved.isSuccess) {
    return <ExamSession key={start.data.attempt.id} data={start.data} saved={saved.data} />;
  }
  const title = start.data?.attempt.title ?? intro.data?.intro.title ?? words.title;
  const failure = intro.error ?? start.error;
  if (failure) {
    return (
      <PlayerError
        title={title}
        onClose={leave}
        message={showError(failure)}
        offline={isAppError(failure) && failure.code === 'network'}
        onRetry={() => {
          setPressed(null);
          void intro.refetch();
          // Safe to repeat: a resume never opens an attempt. A failed Start is left for a press.
          if (start.error && resumeOnly) void start.refetch();
        }}
        retrying={intro.isFetching}
      />
    );
  }
  if (!intro.data || (action === 'resume' && !refused) || start.isFetching || start.data) {
    return <PlayerLoading title={title} onClose={leave} />;
  }
  const shown = intro.data;
  return (
    <ExamIntroView
      intro={shown.intro}
      action={shown.action}
      fresh={fresh}
      onStart={() => {
        const mode = shown.action === 'start' ? 'start' : 'resume';
        setPressed(mode);
        // A refused resume keeps its answer; pressing Resume asks the server again.
        if (mode === 'resume' && refused) void start.refetch();
      }}
      starting={false}
      onSeeResults={(id) => router.push(assessmentRoutes.results(id))}
      onBack={leave}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: space(3), paddingTop: space(16) },
  ring: {
    width: 72,
    height: 72,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space(3),
  },
});
