// "My progress": the average grade and lessons done, each chapter with its share and grade under
// its book (each book once, docs/adr/0118), then every quiz and exam attempt, newest first.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { Award, ChartLine, FileText, ListChecks } from '@/ui/icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  countsText,
  learnRoutes,
  placementBooks,
  sectionCounts,
  useOutline,
  type Outline,
  type OutlineBook,
  type OutlineSection,
} from '@/features/learn';
import { assessmentRoutes } from '@/features/assessments';
import { PlacementRow } from '@/features/practice';
import { formatPercent } from '@/lib/format';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import {
  Arc,
  Button,
  EmptyState,
  ErrorState,
  Row,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Text,
  radius,
  space,
} from '@/ui';
import { AttemptRow } from '../components/AttemptRow';
import { SummaryCard } from '../components/SummaryCard';
import { useAttemptHistory } from '../hooks/useProgress';
import { progressRoutes } from '../model/routes';
import { summarize } from '../model/summary';

export interface ProgressViewProps {
  state: ViewState<Outline>;
  history: ViewState<AttemptHistoryRow[]>;
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
  onRetry: () => void;
  onRetryHistory: () => void;
  onOpenSection: (sectionId: string) => void;
  onGoLearn: () => void;
  /** The kid's badges; left out, there is no line. */
  onBadges?: () => void;
  /** The kid's finished exams; left out, there is no line. */
  onReports?: () => void;
  /** Opens the answers of a finished attempt. */
  onOpenAttempt?: (attemptId: string) => void;
  /** The placement test and its result (docs/adr/0176). */
  placement?: ReactNode;
}

function Failed({ state, onRetry }: { state: ViewState<unknown>; onRetry: () => void }) {
  if (state.status !== 'error') return null;
  return (
    <ErrorState
      message={state.offline ? undefined : state.message}
      offline={state.offline}
      onRetry={onRetry}
      retrying={state.retrying}
    />
  );
}

/**
 * The section's share of lessons done, then its grade once: the chapter grade is the best chapter
 * exam (docs/adr/0112), so a section with its exam says it on the exam line ("Chapter exam: 80%"),
 * and only a section without one carries a grade on the first line. One with nothing to complete,
 * recap videos only for example, says what it holds, in the words of the Learn page.
 */
function sectionLines(s: OutlineSection): string[] {
  const words = strings.progress;
  const pct = (value: number | null) => (value === null ? null : formatPercent(value));
  if (s.lessonsTotal === 0) return [countsText(sectionCounts(s))];
  if (!s.unitTest)
    return [words.sectionSubtitle(s.lessonsCompleted, s.lessonsTotal, pct(s.avgGradePct))];
  return [
    words.sectionSubtitle(s.lessonsCompleted, s.lessonsTotal, null),
    words.unitTestLine(pct(s.unitTest.bestPct)),
  ];
}

function SectionGrades({ books, onOpen }: { books: OutlineBook[]; onOpen: (id: string) => void }) {
  const words = strings.progress;
  return (
    <View style={styles.books}>
      {books.map((book) => (
        <View key={book.key}>
          <Text variant="heading">{book.title}</Text>
          {book.sections.map((s, i) => {
            const title = strings.learn.chapter(s.number, s.title);
            return (
              <Row
                key={s.id}
                title={title}
                subtitle={sectionLines(s)}
                trailing={
                  s.lessonsTotal === 0 ? undefined : (
                    <Arc
                      progress={s.lessonsCompleted / s.lessonsTotal}
                      size={32}
                      accessibilityLabel={words.sectionArc(title)}
                    />
                  )
                }
                onPress={() => onOpen(s.id)}
                last={i === book.sections.length - 1}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

function History(props: ProgressViewProps) {
  const { history, hasMore, loadingMore, onMore, onRetryHistory, onGoLearn, onOpenAttempt } = props;
  const words = strings.progress;
  return (
    <View>
      <Text variant="heading">{words.attempts}</Text>
      {history.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      <Failed state={history} onRetry={onRetryHistory} />
      {history.status === 'ready' && history.data.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={words.noAttempts.title}
          body={words.noAttempts.body}
          actionLabel={words.noAttempts.action}
          onAction={onGoLearn}
        />
      ) : null}
      {history.status === 'ready'
        ? history.data.map((row, i) => (
            <AttemptRow
              key={row.attempt_id}
              row={row}
              onOpen={onOpenAttempt}
              last={i === history.data.length - 1}
            />
          ))
        : null}
      {hasMore ? (
        <Button
          label={words.showOlder}
          variant="text"
          onPress={onMore}
          loading={loadingMore}
          style={styles.more}
        />
      ) : null}
    </View>
  );
}

export function ProgressView(props: ProgressViewProps) {
  const { state, onRetry, onOpenSection, onGoLearn } = props;
  const words = strings.progress;
  const books = state.status === 'ready' ? state.data.books : [];
  return (
    <Screen title={words.title} testID="progress-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton height={168} radius={radius.card} />
          <View>
            <SkeletonRow />
            <SkeletonRow last />
          </View>
        </SkeletonGroup>
      ) : null}
      <Failed state={state} onRetry={onRetry} />
      {state.status === 'ready' && state.data.lessonCount === 0 ? (
        <EmptyState
          icon={ChartLine}
          title={words.empty.title}
          body={words.empty.body}
          actionLabel={words.noAttempts.action}
          onAction={onGoLearn}
        />
      ) : null}
      {state.status === 'ready' && state.data.lessonCount > 0 ? (
        <>
          <SummaryCard summary={summarize(state.data.subjects)} />
          {props.onReports ? (
            <Row
              icon={FileText}
              title={words.reports.title}
              subtitle={words.reports.hint}
              onPress={props.onReports}
              last={!props.onBadges}
              testID="reports-row"
            />
          ) : null}
          {props.onBadges ? (
            <Row
              icon={Award}
              title={words.badges.title}
              subtitle={words.badges.hint}
              onPress={props.onBadges}
              last
              testID="badges-row"
            />
          ) : null}
          {props.placement}
          <SectionGrades books={books} onOpen={onOpenSection} />
          <History {...props} />
        </>
      ) : null}
    </Screen>
  );
}

export function ProgressScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const outline = useOutline();
  const history = useAttemptHistory();
  const rows = history.data ? history.data.pages.flat() : undefined;
  return (
    <ProgressView
      state={toViewState(outline)}
      history={toViewState({ data: rows, error: history.error, isFetching: history.isFetching })}
      hasMore={history.hasNextPage}
      loadingMore={history.isFetchingNextPage}
      onMore={() => void history.fetchNextPage()}
      onRetry={() => void outline.refetch()}
      onRetryHistory={() => void history.refetch()}
      onOpenSection={(id) => router.push(learnRoutes.section(id))}
      placement={
        <PlacementRow available={!!outline.data && placementBooks(outline.data).length > 0} />
      }
      onReports={() => router.push(progressRoutes.reports)}
      onOpenAttempt={(id) => router.push(assessmentRoutes.review(id))}
      onBadges={() => router.push(progressRoutes.badges)}
      onGoLearn={() => router.navigate(learnRoutes.home)}
    />
  );
}

const styles = StyleSheet.create({
  books: { gap: space(6) },
  more: { alignSelf: 'flex-start', marginTop: space(3) },
});
