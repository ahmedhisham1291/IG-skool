// Every question of a closed attempt with the kid's answer and, once the server opens them, the
// worked solutions. Before that (an exam with attempts left) it says why and offers one next step.
import { isAppError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { CircleCheck } from '@/ui/icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import {
  Button,
  EmptyState,
  ErrorState,
  Notice,
  Screen,
  Segmented,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  space,
} from '@/ui';
import { ReviewItem } from '../components/ReviewItem';
import { useAttemptReview } from '../hooks/useAttempts';
import { QuestionImagesProvider } from '../hooks/useQuestionImages';
import { leave } from '../hooks/useLeave';
import { filterReview, type ReviewFilter } from '../model/results';
import { assessmentRoutes } from '../model/routes';
import type { ReviewQuestion } from '../model/types';

const words = strings.assessments.review;

export interface ReviewViewProps {
  title: string;
  questions: ReviewQuestion[];
  filter: ReviewFilter;
  onFilter: (filter: ReviewFilter) => void;
  onBack: () => void;
  /** False while the server keeps the keys and solutions back (an exam with attempts left). */
  solutionsOpen?: boolean;
  /** The kid's own copy only: start the exam again. */
  onTryAgain?: () => void;
  /** The kid's own copy only: opens the lesson that teaches a question. */
  onOpenLesson?: (lessonId: string) => void;
}

export function ReviewView({
  title,
  questions,
  filter,
  onFilter,
  onBack,
  solutionsOpen = true,
  onTryAgain,
  onOpenLesson,
}: ReviewViewProps) {
  const shown = filterReview(questions, filter);
  const locked = !solutionsOpen;
  return (
    <Screen
      testID="review"
      title={words.title}
      subtitle={title}
      onBack={onBack}
      footer={
        locked && onTryAgain ? (
          <Button label={words.locked.tryAgain} onPress={onTryAgain} />
        ) : undefined
      }
    >
      {locked ? <Notice message={onTryAgain ? words.locked.kid : words.locked.other} /> : null}
      <Segmented
        accessibilityLabel={words.filter}
        options={[
          { value: 'all', label: words.all },
          { value: 'wrong', label: words.wrong },
        ]}
        value={filter}
        onChange={onFilter}
      />
      {shown.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title={words.allRight.title}
          body={words.allRight.body}
          actionLabel={words.all}
          onAction={() => onFilter('all')}
        />
      ) : (
        <View style={styles.list}>
          {shown.map((q, i) => (
            <ReviewItem
              key={q.question_id}
              question={q}
              number={questions.indexOf(q) + 1}
              total={questions.length}
              last={i === shown.length - 1}
              onOpenLesson={onOpenLesson}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

export function ReviewLoading({ onBack }: { onBack: () => void }) {
  return (
    <Screen testID="review-loading" title={words.title} onBack={onBack}>
      <SkeletonGroup>
        <Skeleton height={44} radius={14} />
        <Skeleton width="35%" height={14} />
        <SkeletonText lines={3} />
        <Skeleton height={56} radius={14} />
        <Skeleton height={56} radius={14} />
      </SkeletonGroup>
    </Screen>
  );
}

/**
 * `onBack` leaves to Learn by default; the parent's copy goes back to the child's page.
 * `canTryAgain` is for the kid's own copy: while solutions are closed it offers the exam again.
 */
export function ReviewScreen({
  attemptId,
  onBack = leave,
  canTryAgain = false,
}: {
  attemptId: string;
  onBack?: () => void;
  canTryAgain?: boolean;
}) {
  const review = useAttemptReview(attemptId);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  // A failed refresh keeps what is on screen; the error shows only when there is nothing yet.
  if (review.error && !review.data) {
    return (
      <Screen title={words.title} onBack={onBack}>
        <ErrorState
          message={showError(review.error)}
          offline={isAppError(review.error) && review.error.code === 'network'}
          onRetry={() => void review.refetch()}
          retrying={review.isFetching}
        />
      </Screen>
    );
  }
  if (!review.data) return <ReviewLoading onBack={onBack} />;
  const { assessment_id: assessmentId } = review.data.attempt;
  return (
    <QuestionImagesProvider attemptId={attemptId} questions={review.data.questions}>
      <ReviewView
        title={review.data.attempt.title}
        questions={review.data.questions}
        filter={filter}
        onFilter={setFilter}
        onBack={onBack}
        solutionsOpen={review.data.solutions_open}
        onOpenLesson={canTryAgain ? (id) => router.push(assessmentRoutes.lesson(id)) : undefined}
        onTryAgain={
          canTryAgain ? () => router.replace(assessmentRoutes.exam(assessmentId)) : undefined
        }
      />
    </QuestionImagesProvider>
  );
}

const styles = StyleSheet.create({ list: { gap: space(8) } });
