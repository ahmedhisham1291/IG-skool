// A child's "Master My Mistakes" on the parent's phone (docs/adr/0195): what it is, and the chapters with
// questions that wait. The child does the work on their own phone; a chapter opens its lessons here.
import type { ChapterMistakesRow } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { MistakeChapters, countMistakes, useMistakeChapters } from '@/features/practice';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Screen, SkeletonGroup, SkeletonRow, Text } from '@/ui';
import { CircleCheck } from '@/ui/icons';
import { useBack } from '../hooks/useBack';
import { useKid } from '../hooks/useFamily';
import { familyRoutes } from '../model/routes';
import { kidName } from '../model/summary';

const words = strings.family.kid.mistakes;

export interface KidMistakesViewProps {
  name: string;
  state: ViewState<ChapterMistakesRow[]>;
  onRetry: () => void;
  onOpen: (sectionId: string) => void;
  onBack: () => void;
}

export function KidMistakesView({ name, state, onRetry, onOpen, onBack }: KidMistakesViewProps) {
  return (
    <Screen
      testID="kid-mistakes"
      title={strings.practice.title}
      subtitle={name || undefined}
      onBack={onBack}
    >
      {name ? (
        <>
          <Text variant="body">{words.intro(name)}</Text>
          <Text variant="body" tone="textMuted">
            {words.how(name)}
          </Text>
        </>
      ) : null}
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
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.length === 0 ? (
        <EmptyState icon={CircleCheck} title={words.empty.title} body={words.empty.body(name)} />
      ) : null}
      {state.status === 'ready' && state.data.length > 0 ? (
        <>
          <Text variant="heading">{strings.practice.waiting(countMistakes(state.data))}</Text>
          <MistakeChapters rows={state.data} onOpen={onOpen} />
        </>
      ) : null}
    </Screen>
  );
}

export function KidMistakesScreen({ kidId }: { kidId: string }) {
  const router = useRouter();
  const back = useBack(familyRoutes.kid(kidId));
  useRefreshOnFocus();
  const { kid } = useKid(kidId);
  const chapters = useMistakeChapters(kidId);
  return (
    <KidMistakesView
      name={kid ? kidName(kid) : ''}
      state={toViewState(chapters)}
      onRetry={() => void chapters.refetch()}
      onOpen={(sectionId) => router.push(familyRoutes.section(kidId, sectionId))}
      onBack={back}
    />
  );
}
