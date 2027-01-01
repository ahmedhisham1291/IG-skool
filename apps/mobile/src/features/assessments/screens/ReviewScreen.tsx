// Every question of a closed attempt with the kid's answer and, once the server opens them, the
// worked solutions. Before that (an exam with attempts left) it says why and offers one next step.
// For an exam it is a report (docs/adr/0186): the grade, the numbers and the mistakes come first. It
// is only ever drawn on the screen: there is no file to save, share or print.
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
  ScrollTarget,
  Segmented,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  Text,
  space,
} from '@/ui';
import { Pages } from '../components/Pages';
import { ReportHead, type ReportHeadProps } from '../components/ReportHead';
import { ReviewItem } from '../components/ReviewItem';
import { useAttemptReview } from '../hooks/useAttempts';
import { QuestionImagesProvider } from '../hooks/useQuestionImages';
import { leave } from '../hooks/useLeave';
import { pageOf, pageWith } from '../model/pages';
import { filterReview, summarise, type ReviewFilter } from '../model/results';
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
  /** An exam's report; left out for a quiz. */
  report?: Pick<ReportHeadProps, 'student' | 'date' | 'summary'>;
  /** The page shown first (gallery). */
  startPage?: number;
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
  report,
  startPage = 0,
}: ReviewViewProps) {
  const [page, setPage] = useState(startPage);
  // The mistake that was tapped in the report; `tap` tells a second tap on the same one.
  const [opened, setOpened] = useState<{ index: number; tap: number } | null>(null);
  const shown = filterReview(questions, filter);
  const onPage = pageOf(shown, page);
  const locked = !solutionsOpen;
  const turn = (next: number) => {
    setOpened(null);
    setPage(next);
  };
  const choose = (next: ReviewFilter) => {
    turn(0);
    onFilter(next);
  };
  const openQuestion = (index: number) => {
    onFilter('all');
    setPage(pageWith(index));
    setOpened((before) => ({ index, tap: (before?.tap ?? 0) + 1 }));
  };
  return (
    <Screen
      // A new page starts at its top, or at the mistake that was tapped.
      key={`page-${page}`}
      testID="review"
      title={report ? strings.assessments.report.title : words.title}
      // The report's first page carries the exam's name on its card.
      subtitle={report && page === 0 ? undefined : title}
      onBack={onBack}
      footer={
        onTryAgain ? <Button label={words.locked.tryAgain} onPress={onTryAgain} /> : undefined
      }
    >
      {report && page === 0 ? (
        <>
          <ReportHead
            {...report}
            title={title}
            questions={questions}
            onOpenQuestion={openQuestion}
          />
          <Text variant="heading">{strings.assessments.report.questions}</Text>
        </>
      ) : null}
      {locked ? <Notice message={onTryAgain ? words.locked.kid : words.locked.other} /> : null}
      <Segmented
        accessibilityLabel={words.filter}
        options={[
          { value: 'all', label: words.all },
          { value: 'wrong', label: words.wrong },
        ]}
        value={filter}
        onChange={choose}
      />
      {shown.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title={words.allRight.title}
          body={words.allRight.body}
          actionLabel={words.all}
          onAction={() => choose('all')}
        />
      ) : (
        <View style={styles.list}>
          {onPage.map((q, i) => (
            <ScrollTarget
              key={q.question_id}
              request={q === questions[opened?.index ?? -1] ? opened?.tap : undefined}
            >
              <ReviewItem
                question={q}
                number={questions.indexOf(q) + 1}
                total={questions.length}
                last={i === onPage.length - 1}
                onOpenLesson={onOpenLesson}
              />
            </ScrollTarget>
          ))}
        </View>
      )}
      <Pages page={page} total={shown.length} onPage={turn} />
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
  student,
}: {
  attemptId: string;
  onBack?: () => void;
  canTryAgain?: boolean;
  /** Whose report it is. */
  student?: string;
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
  const { attempt, attempts_left: attemptsLeft, solutions_open: solutionsOpen } = review.data;
  // Solutions that are open leave the exam to be taken again only where an attempt is left.
  const again = canTryAgain && (!solutionsOpen || (attemptsLeft ?? 0) > 0);
  return (
    <QuestionImagesProvider attemptId={attemptId} questions={review.data.questions}>
      <ReviewView
        title={attempt.title}
        questions={review.data.questions}
        filter={filter}
        onFilter={setFilter}
        onBack={onBack}
        solutionsOpen={solutionsOpen}
        report={
          attempt.kind === 'exam'
            ? {
                ...(student ? { student } : {}),
                date: attempt.submitted_at ?? attempt.started_at,
                summary: summarise(review.data),
              }
            : undefined
        }
        onOpenLesson={canTryAgain ? (id) => router.push(assessmentRoutes.lesson(id)) : undefined}
        onTryAgain={
          again ? () => router.replace(assessmentRoutes.exam(attempt.assessment_id)) : undefined
        }
      />
    </QuestionImagesProvider>
  );
}

const styles = StyleSheet.create({ list: { gap: space(8) } });
