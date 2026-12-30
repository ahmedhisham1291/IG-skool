// "Find a lesson" (docs/adr/0161): type a word of the lesson or its chapter and open it.
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Input, Row, Screen, SkeletonGroup, SkeletonRow } from '@/ui';
import { PlayCircle, SearchX } from '@/ui/icons';
import { lessonLine } from '../components/OutlineRows';
import { useOutline } from '../hooks/useLearn';
import type { Outline } from '../model/outline';
import { learnRoutes } from '../model/routes';
import { findLessons, plainWords, type LessonHit } from '../model/search';

const words = strings.learn.search;

export interface SearchViewProps {
  state: ViewState<Outline>;
  onRetry: () => void;
  onOpen: (lessonId: string) => void;
  onBack: () => void;
  /** For the gallery. */
  initial?: string;
}

function HitRow({
  hit,
  last,
  onOpen,
}: {
  hit: LessonHit;
  last: boolean;
  onOpen: SearchViewProps['onOpen'];
}) {
  const { lesson, section, book } = hit;
  const locked = lesson.state === 'locked';
  const place = strings.learn.chapterInBook(book, section.number, section.title);
  return (
    <Row
      icon={lesson.kind === 'recap' ? PlayCircle : undefined}
      title={lesson.title}
      subtitle={lesson.kind === 'recap' ? place : [place, lessonLine(lesson)]}
      quiet={lesson.comingSoon}
      onPress={locked ? undefined : () => onOpen(lesson.id)}
      last={last}
      testID={`hit-${lesson.id}`}
    />
  );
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
      {hits.map((hit, i) => (
        <HitRow key={hit.lesson.id} hit={hit} last={i === hits.length - 1} onOpen={onOpen} />
      ))}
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
