// Every finished exam of a child, newest first; each opens its report (docs/adr/0186). The kid and
// the parent have the same page.
import type { AttemptHistoryRow } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Button, EmptyState, ErrorState, Screen, SkeletonGroup, SkeletonRow, space } from '@/ui';
import { FileText } from '@/ui/icons';
import { AttemptRow } from '../components/AttemptRow';
import { useExamReports } from '../hooks/useProgress';

const words = strings.progress.reports;

export interface ReportsViewProps {
  state: ViewState<AttemptHistoryRow[]>;
  /** The child's name, on the parent's page. */
  name?: string;
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
  onRetry: () => void;
  onOpen: (attemptId: string) => void;
  onBack: () => void;
}

export function ReportsView(props: ReportsViewProps) {
  const { state } = props;
  return (
    <Screen
      testID="exam-reports"
      title={words.title}
      subtitle={props.name ? words.hintFor(props.name) : words.hint}
      onBack={props.onBack}
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={props.onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.length === 0 ? (
        <EmptyState icon={FileText} title={words.empty.title} body={words.empty.body} />
      ) : null}
      {state.status === 'ready' && state.data.length > 0 ? (
        <View>
          {state.data.map((row, i) => (
            <AttemptRow
              key={row.attempt_id}
              row={row}
              onOpen={props.onOpen}
              last={i === state.data.length - 1}
            />
          ))}
          {props.hasMore ? (
            <Button
              label={strings.progress.showOlder}
              variant="text"
              onPress={props.onMore}
              loading={props.loadingMore}
              style={styles.more}
            />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

export interface ReportsScreenProps {
  /** A parent's child; the signed-in kid when left out. */
  kidId?: string;
  name?: string;
  onOpen: (attemptId: string) => void;
  onBack: () => void;
}

export function ReportsScreen({ kidId, name, onOpen, onBack }: ReportsScreenProps) {
  useRefreshOnFocus();
  const reports = useExamReports(kidId);
  return (
    <ReportsView
      state={toViewState({
        data: reports.data?.pages.flat(),
        error: reports.error,
        isFetching: reports.isFetching,
      })}
      name={name}
      hasMore={reports.hasNextPage}
      loadingMore={reports.isFetchingNextPage}
      onMore={() => void reports.fetchNextPage()}
      onRetry={() => void reports.refetch()}
      onOpen={onOpen}
      onBack={onBack}
    />
  );
}

const styles = StyleSheet.create({ more: { alignSelf: 'flex-start', marginTop: space(3) } });
