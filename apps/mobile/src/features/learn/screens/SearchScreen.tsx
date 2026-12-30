// "Find a lesson" (docs/adr/0161): type a word of the lesson or its chapter and open it.
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Input, Screen, SkeletonGroup, SkeletonRow } from '@/ui';
import { SearchX } from '@/ui/icons';
import { LessonHits } from '../components/LessonHits';
import { useOutline } from '../hooks/useLearn';
import type { Outline } from '../model/outline';
import { learnRoutes } from '../model/routes';
import { findLessons, plainWords } from '../model/search';

const words = strings.learn.search;

export interface SearchViewProps {
  state: ViewState<Outline>;
  onRetry: () => void;
  onOpen: (lessonId: string) => void;
  onBack: () => void;
  /** For the gallery. */
  initial?: string;
}

function Hits({
  outline,
  typed,
  onOpen,
}: {
  outline: Outline;
  typed: string;
  onOpen: SearchViewProps['onOpen'];
}) {
  const hits = useMemo(() => findLessons(outline, typed), [outline, typed]);
  if (plainWords(typed) === '') return null;
  if (hits.length === 0)
    return <EmptyState icon={SearchX} title={words.none.title} body={words.none.body} />;
  return (
    <View accessibilityLiveRegion="polite">
      <LessonHits hits={hits} onOpen={onOpen} />
    </View>
  );
}

export function SearchView({ state, onRetry, onOpen, onBack, initial = '' }: SearchViewProps) {
  const [typed, setTyped] = useState(initial);
  return (
    <Screen title={words.title} onBack={onBack} testID="search-screen">
      <Input
        label={words.label}
        hint={words.hint}
        value={typed}
        onChangeText={setTyped}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
        maxLength={60}
        testID="search-input"
      />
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
      {state.status === 'ready' ? (
        <Hits outline={state.data} typed={typed} onOpen={onOpen} />
      ) : null}
    </Screen>
  );
}

export function SearchScreen() {
  const router = useRouter();
  const outline = useOutline();
  return (
    <SearchView
      state={toViewState(outline)}
      onRetry={() => void outline.refetch()}
      onOpen={(id) => router.push(learnRoutes.lesson(id))}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
    />
  );
}
