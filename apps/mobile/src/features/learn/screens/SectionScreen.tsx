// One section: its lessons in order, each with its state (done, started, new or locked), then
// its end-of-unit test when it has one (W66c).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { assessmentRoutes } from '@/features/assessments';
import { BookOpen, SearchX } from 'lucide-react-native';
import { View } from 'react-native';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Notice,
  Screen,
  SkeletonGroup,
  SkeletonRow,
  SkeletonText,
  Text,
} from '@/ui';
import { LessonRow } from '../components/OutlineRows';
import { UnitTestRow } from '../components/UnitTestRow';
import { useOutline } from '../hooks/useLearn';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { findSection, type OutlineSection } from '../model/outline';
import { learnRoutes } from '../model/routes';
import { lessonsUnfinished } from '../model/unitTest';

export interface SectionViewProps {
  /** Ready with null: no such section for this kid. */
  state: ViewState<OutlineSection | null>;
  onBack: () => void;
  onRetry: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenUnitTest: (assessmentId: string) => void;
}

function UnitTest({
  section,
  onOpen,
}: {
  section: OutlineSection;
  onOpen: (assessmentId: string) => void;
}) {
  const test = section.unitTest;
  if (!test) return null;
  const words = strings.learn.unitTest;
  const note = test.state === 'not_started' && lessonsUnfinished(section);
  return (
    <View>
      <Text variant="heading">{words.heading}</Text>
      {note ? <Notice message={words.unfinished} /> : null}
      <UnitTestRow test={test} onOpen={onOpen} />
    </View>
  );
}

export function SectionView({
  state,
  onBack,
  onRetry,
  onOpenLesson,
  onOpenUnitTest,
}: SectionViewProps) {
  const words = strings.learn;
  const section = state.status === 'ready' ? state.data : null;
  return (
    <Screen
      onBack={onBack}
      title={section?.title}
      subtitle={
        section ? words.sectionSubtitle(section.lessonsCompleted, section.lessonsTotal) : undefined
      }
      testID="section-screen"
    >
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonText lines={2} />
          <View>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow last />
          </View>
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
      {state.status === 'ready' && !section ? (
        <EmptyState
          icon={SearchX}
          title={words.notFound.title}
          body={words.notFound.body}
          actionLabel={words.backToLearn}
          onAction={onBack}
        />
      ) : null}
      {section && section.locked ? <Notice message={words.lockedNotice} /> : null}
      {section && section.lessons.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={words.sectionEmpty.title}
          body={words.sectionEmpty.body}
        />
      ) : null}
      {section && section.lessons.length > 0 ? (
        <View>
          {section.lessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              index={i}
              onOpen={onOpenLesson}
              last={i === section.lessons.length - 1}
            />
          ))}
        </View>
      ) : null}
      {section ? <UnitTest section={section} onOpen={onOpenUnitTest} /> : null}
    </Screen>
  );
}

export function SectionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const sectionId = idParam(params.id);
  const outline = useOutline();
  const base = toViewState(outline);
  const state: ViewState<OutlineSection | null> =
    base.status === 'ready'
      ? { status: 'ready', data: sectionId ? findSection(base.data, sectionId) : null }
      : base;
  const back = () => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home));
  return (
    <SectionView
      state={state}
      onBack={back}
      onRetry={() => void outline.refetch()}
      onOpenLesson={(id) => router.push(learnRoutes.lesson(id))}
      onOpenUnitTest={(id) => router.push(assessmentRoutes.exam(id))}
    />
  );
}
