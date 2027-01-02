// After a quiz or an exam: the grade in the arc, the numbers, and the way to the solutions.
import { isAppError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { Send } from '@/ui/icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { showError } from '@/lib/errors';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import {
  Arc,
  Button,
  EmptyState,
  ErrorState,
  Hero,
  Notice,
  Row,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Slot,
  Text,
  space,
} from '@/ui';
import { handedInUnseen, useAttemptReview } from '../hooks/useAttempts';
import { leave } from '../hooks/useLeave';
import { gradeShare, isWeakQuiz, summarise, type ResultSummary } from '../model/results';
import { assessmentRoutes } from '../model/routes';

const words = strings.assessments.results;

export interface ResultsViewProps {
  title: string;
  summary: ResultSummary;
  onReview: () => void;
  onTryAgain?: () => void;
  onDone: () => void;
  /** After a weak quiz: the way back to the lab (docs/adr/0199). */
  lab?: ReactNode;
  /** Draw the grade arc once (off in the gallery, for a still picture). */
  animate?: boolean;
}

export function ResultsView({
  title,
  summary,
  onReview,
  onTryAgain,
  onDone,
  lab,
  animate = true,
}: ResultsViewProps) {
  const percent = summary.percent === null ? '–' : formatPercent(summary.percent);
  return (
    <Screen
      testID="results"
      hero={
        <Hero>
          <Text variant="label" tone="onInkMuted">
            {summary.kind === 'quiz' ? words.quizTitle : words.examTitle}
          </Text>
          <Text variant="title" tone="onInk">
            {title}
          </Text>
          <View style={styles.arc}>
            <Arc
              size={168}
              onInk
              animate={animate}
              progress={gradeShare(summary)}
              accessibilityLabel={words.grade}
              accessibilityValueText={percent}
            >
              <Text variant="numeral" tone="onInk" tabular>
                {percent}
              </Text>
            </Arc>
          </View>
        </Hero>
      }
      footer={
        <>
          <Button label={words.review} onPress={onReview} />
          {onTryAgain ? (
            <Button label={words.tryAgain} variant="secondary" onPress={onTryAgain} />
          ) : null}
          <Button label={words.done} variant="text" onPress={onDone} style={styles.centerText} />
        </>
      }
    >
      {summary.late ? <Notice tone="danger" message={words.late} /> : null}
      {lab}
      <View>
        <Row title={words.marks} value={words.score(summary.score, summary.maxScore)} />
        <Row
          title={words.questions}
          value={words.correct(summary.correct, summary.total)}
          last={summary.durationS === null}
        />
        {summary.durationS !== null ? (
          <Row title={words.time} value={words.duration(summary.durationS)} last />
        ) : null}
      </View>
    </Screen>
  );
}

export function ResultsLoading() {
  return (
    <Screen
      testID="results-loading"
      hero={
        <Hero>
          <SkeletonGroup>
            <Skeleton width="30%" height={14} onInk />
            <Skeleton width="70%" height={28} onInk />
            <View style={styles.arc}>
              <Skeleton width={168} height={168} round onInk />
            </View>
          </SkeletonGroup>
        </Hero>
      }
    >
      <SkeletonGroup>
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow last />
      </SkeletonGroup>
    </Screen>
  );
}

/** The hand-in arrived, and its result cannot be shown while the chapter is closed. */
export function HandedInView({ onDone }: { onDone: () => void }) {
  const handedIn = strings.assessments.handedIn;
  return (
    <Screen testID="handed-in" onBack={onDone}>
      <EmptyState
        icon={Send}
        title={handedIn.title}
        body={handedIn.body}
        actionLabel={handedIn.done}
        onAction={onDone}
      />
    </Screen>
  );
}

export function ResultsScreen({ attemptId }: { attemptId: string }) {
  const review = useAttemptReview(attemptId);
  // A failed refresh keeps what is on screen; the error shows only when there is nothing yet.
  if (review.error && !review.data) {
    if (handedInUnseen(attemptId, review.error)) return <HandedInView onDone={leave} />;
    return (
      <Screen onBack={leave}>
        <ErrorState
          message={showError(review.error)}
          offline={isAppError(review.error) && review.error.code === 'network'}
          onRetry={() => void review.refetch()}
          retrying={review.isFetching}
        />
      </Screen>
    );
  }
  if (!review.data) return <ResultsLoading />;
  const { attempt } = review.data;
  return (
    <ResultsView
      title={attempt.title}
      summary={summarise(review.data)}
      onReview={() => router.push(assessmentRoutes.review(attemptId))}
      onTryAgain={
        attempt.kind === 'quiz'
          ? () => router.replace(assessmentRoutes.quiz(attempt.assessment_id))
          : undefined
      }
      onDone={leave}
      lab={
        isWeakQuiz(attempt) ? (
          <Slot name="labAfterQuiz" assessmentId={attempt.assessment_id} />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  arc: { alignItems: 'center', paddingTop: space(4) },
  centerText: { alignSelf: 'center' },
});
