// Every question of a closed attempt with the kid's answer and the worked solution.
import { isAppError } from '@ig-skool/shared';
import { CircleCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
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
import type { ReviewQuestion } from '../model/types';

const words = strings.assessments.review;

export interface ReviewViewProps {
  title: string;
  questions: ReviewQuestion[];
  filter: ReviewFilter;
  onFilter: (filter: ReviewFilter) => void;
  onBack: () => void;
}

export function ReviewView({ title, questions, filter, onFilter, onBack }: ReviewViewProps) {
  const shown = filterReview(questions, filter);
  return (
    <Screen testID="review" title={words.title} subtitle={title} onBack={onBack}>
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

/** `onBack` leaves to Learn by default; the parent's copy goes back to the child's page. */
export function ReviewScreen({
  attemptId,
  onBack = leave,
}: {
  attemptId: string;
  onBack?: () => void;
}) {
  const review = useAttemptReview(attemptId);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  if (review.error) {
    return (
      <Screen title={words.title} onBack={onBack}>
        <ErrorState
          message={userMessage(review.error)}
          offline={isAppError(review.error) && review.error.code === 'network'}
          onRetry={() => void review.refetch()}
          retrying={review.isFetching}
        />
      </Screen>
    );
  }
  if (!review.data) return <ReviewLoading onBack={onBack} />;
  return (
    <QuestionImagesProvider attemptId={attemptId} questions={review.data.questions}>
      <ReviewView
        title={review.data.attempt.title}
        questions={review.data.questions}
        filter={filter}
        onFilter={setFilter}
        onBack={onBack}
      />
    </QuestionImagesProvider>
  );
}

const styles = StyleSheet.create({ list: { gap: space(8) } });
