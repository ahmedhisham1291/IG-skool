// The kid's home: the Continue card, then the sections with their progress. The next lesson's
// video is two taps away: Continue, then play.
import { useRouter } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import { View } from 'react-native';
import { useCurrentName } from '@/features/auth';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Notice,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Text,
  radius,
} from '@/ui';
import { ContinueCard } from '../components/ContinueCard';
import { SectionRow } from '../components/OutlineRows';
import { useOutline } from '../hooks/useLearn';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import type { Outline } from '../model/outline';
import { learnRoutes } from '../model/routes';

export interface LearnViewProps {
  title: string;
  state: ViewState<Outline>;
  onRetry: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenSection: (sectionId: string) => void;
}

function LearnLoading() {
  return (
    <SkeletonGroup>
      <Skeleton height={188} radius={radius.card} />
      <View>
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow last />
      </View>
    </SkeletonGroup>
  );
}

function OutlineBody({
  outline,
  onOpenLesson,
  onOpenSection,
  onRetry,
}: Omit<LearnViewProps, 'title' | 'state'> & { outline: Outline }) {
  const words = strings.learn;
  if (outline.lessonCount === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={strings.kit.checkAgain}
        onAction={onRetry}
      />
    );
  }
  const several = outline.subjects.length > 1;
  return (
    <>
      {outline.open ? (
        <ContinueCard target={outline.next} onOpen={onOpenLesson} />
      ) : (
        <Notice message={words.lockedNotice} />
      )}
      {outline.subjects.map((subject) => (
        <View key={subject.id}>
          <Text variant="heading">{several ? subject.title : words.sections}</Text>
          {subject.sections.map((section, i) => (
            <SectionRow
              key={section.id}
              section={section}
              onOpen={onOpenSection}
              last={i === subject.sections.length - 1}
            />
          ))}
        </View>
      ))}
    </>
  );
}

export function LearnView({ title, state, onRetry, ...open }: LearnViewProps) {
  return (
    <Screen title={title} testID="learn-screen">
      {state.status === 'loading' ? <LearnLoading /> : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.offline ? undefined : state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' ? (
        <OutlineBody outline={state.data} onRetry={onRetry} {...open} />
      ) : null}
    </Screen>
  );
}

export function LearnScreen() {
  const router = useRouter();
  useRefreshOnFocus();
  const name = useCurrentName();
  const outline = useOutline();
  return (
    <LearnView
      title={strings.home.greeting(name, new Date().getHours())}
      state={toViewState(outline)}
      onRetry={() => void outline.refetch()}
      onOpenLesson={(id) => router.push(learnRoutes.lesson(id))}
      onOpenSection={(id) => router.push(learnRoutes.section(id))}
    />
  );
}
