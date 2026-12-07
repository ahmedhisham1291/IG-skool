// The body under the kid page's switch: sections or attempts, with their own states.
import type { AttemptHistoryRow, SectionProgressRow } from '@ig-skool/shared';
import { BookOpen, ClipboardCheck } from 'lucide-react-native';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, SkeletonGroup, SkeletonRow } from '@/ui';
import { AttemptRows } from './AttemptRows';
import { SectionRows } from './SectionRows';

const words = strings.family.kid;

export type KidTabState =
  | {
      tab: 'progress';
      state: ViewState<SectionProgressRow[]>;
      onRetry: () => void;
      onOpen: (sectionId: string) => void;
    }
  | {
      tab: 'attempts';
      state: ViewState<AttemptHistoryRow[]>;
      onRetry: () => void;
      onOpen: (attemptId: string) => void;
      hasMore: boolean;
      loadingMore: boolean;
      onMore: () => void;
    };

export function KidTabBody({ state: body }: { state: KidTabState }) {
  const { state } = body;
  if (state.status === 'loading') {
    return (
      <SkeletonGroup>
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow last />
      </SkeletonGroup>
    );
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        message={state.message}
        offline={state.offline}
        onRetry={body.onRetry}
        retrying={state.retrying}
      />
    );
  }
  if (body.tab === 'progress') {
    if (body.state.status !== 'ready' || body.state.data.length === 0) {
      return (
        <EmptyState icon={BookOpen} title={words.noSections.title} body={words.noSections.body} />
      );
    }
    return <SectionRows sections={body.state.data} onOpen={body.onOpen} />;
  }
  if (body.state.status !== 'ready' || body.state.data.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title={words.noAttempts.title}
        body={words.noAttempts.body}
      />
    );
  }
  return (
    <AttemptRows
      attempts={body.state.data}
      onOpen={body.onOpen}
      hasMore={body.hasMore}
      loadingMore={body.loadingMore}
      onMore={body.onMore}
    />
  );
}
