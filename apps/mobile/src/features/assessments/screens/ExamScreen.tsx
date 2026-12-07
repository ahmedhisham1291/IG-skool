import { isAppError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { Send, TimerOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { Button, Icon, Notice, Screen, Text, colors, radius, space } from '@/ui';
import { PlayerError, PlayerLoading } from '../components/PlayerStates';
import {
  useExamIntro,
  useSavedExam,
  useStartAttempt,
  type StartedAttempt,
} from '../hooks/useAttempts';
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
  error: string | null;
  onRetry: () => void;
}

/** While the answers are sent: by the kid, by the timer, or after a failed send. */
export function ExamSubmitView({ phase, error, onRetry }: ExamSubmitViewProps) {
  const timeUp = phase === 'timeUp';
  return (
    <Screen
      testID="exam-submit"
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
          {timeUp ? words.timeUp : words.submittingTitle}
        </Text>
        <Text variant="bodyLarge" tone="textMuted" align="center">
          {words.submittingBody}
        </Text>
      </View>
      {phase === 'failed' ? <Notice tone="danger" message={error ?? words.submitFailed} /> : null}
    </Screen>
  );
}

function ExamSession({ data, saved }: { data: StartedAttempt; saved: SavedExam | null }) {
  const e = useExamPlayer(data, saved);
  if (e.phase !== 'running') {
    const message = e.submitError
      ? `${userMessage(e.submitError)} ${words.submitFailed}`
      : words.submitFailed;
    return (
      <ExamSubmitView
        phase={e.phase}
        error={e.phase === 'failed' ? message : null}
        onRetry={e.send}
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

export function ExamScreen({ assessmentId }: { assessmentId: string }) {
  const intro = useExamIntro(assessmentId);
  const [pressed, setPressed] = useState(false);
  const action = intro.data?.action;
  const start = useStartAttempt(assessmentId, pressed || action === 'resume');
  const saved = useSavedExam(start.data?.attempt.id);
  const title = start.data?.attempt.title ?? intro.data?.intro.title ?? words.title;
  const failure = intro.error ?? start.error;
  if (failure) {
    return (
      <PlayerError
        title={title}
        onClose={leave}
        message={userMessage(failure)}
        offline={isAppError(failure) && failure.code === 'network'}
        onRetry={() => {
          setPressed(false);
          void intro.refetch();
        }}
        retrying={intro.isFetching}
      />
    );
  }
  if (start.data && saved.isSuccess) {
    return <ExamSession key={start.data.attempt.id} data={start.data} saved={saved.data} />;
  }
  if (!intro.data || action === 'resume' || start.isFetching || start.data) {
    return <PlayerLoading title={title} onClose={leave} />;
  }
  return (
    <ExamIntroView
      intro={intro.data.intro}
      action={intro.data.action}
      onStart={() => setPressed(true)}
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
