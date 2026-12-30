// "Saved lessons" (docs/adr/0162): what the kid marked to come back to, the newest first.
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Screen, SkeletonGroup, SkeletonRow } from '@/ui';
import { Bookmark } from '@/ui/icons';
import { LessonHits } from '../components/LessonHits';
import { useOutline } from '../hooks/useLearn';
import { useSavedIds } from '../hooks/useSaved';
import { learnRoutes } from '../model/routes';
import { savedHits } from '../model/saved';
import type { LessonHit } from '../model/search';

const words = strings.learn.saved;

export interface SavedViewProps {
  state: ViewState<LessonHit[]>;
  onRetry: () => void;
  onOpen: (lessonId: string) => void;
  onBack: () => void;
}

export function SavedView({ state, onRetry, onOpen, onBack }: SavedViewProps) {
  return (
    <Screen title={words.title} onBack={onBack} testID="saved-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.length === 0 ? (
        <EmptyState icon={Bookmark} title={words.empty.title} body={words.empty.body} />
      ) : null}
      {state.status === 'ready' ? (
        <View>
          <LessonHits hits={state.data} onOpen={onOpen} />
        </View>
      ) : null}
    </Screen>
  );
}

export function SavedScreen() {
  const router = useRouter();
  const outline = useOutline();
  const ids = useSavedIds();
  const data = outline.data && ids.data ? savedHits(outline.data, ids.data) : undefined;
  const retry = () => {
    void outline.refetch();
    void ids.refetch();
  };
  return (
    <SavedView
      state={toViewState({
        data,
        error: outline.error ?? ids.error,
        isFetching: outline.isFetching || ids.isFetching,
      })}
      onRetry={retry}
      onOpen={(id) => router.push(learnRoutes.lesson(id))}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
    />
  );
}
