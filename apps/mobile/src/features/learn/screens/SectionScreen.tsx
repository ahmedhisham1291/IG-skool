// One chapter (a book unit): "Chapter 1: Integers" with its progress, then its lessons and recap
// items in order, the chapter lab and the chapter exam (docs/adr/0112).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { assessmentRoutes } from '@/features/assessments';
import { BookOpen, SearchX } from '@/ui/icons';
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
} from '@/ui';
import { ChapterList } from '../components/ChapterList';
import { countsText } from '../components/OutlineRows';
import { sectionCounts } from '../model/chapter';
import { useOutline } from '../hooks/useLearn';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { findSection, type OutlineSection } from '../model/outline';
import { learnRoutes } from '../model/routes';

export interface SectionViewProps {
  /** Ready with null: no such section for this kid. */
  state: ViewState<OutlineSection | null>;
  onBack: () => void;
  onRetry: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenUnitTest: (assessmentId: string) => void;
  /** The chapter lab; left out, its row does nothing (the gallery). */
  onOpenChapterLab?: (sectionId: string) => void;
}

export function SectionView({
  state,
  onBack,
  onRetry,
  onOpenLesson,
  onOpenUnitTest,
  onOpenChapterLab,
}: SectionViewProps) {
  const words = strings.learn;
  const section = state.status === 'ready' ? state.data : null;
  // A chapter lab alone fills a chapter too (docs/adr/0177).
  const filled =
    section !== null &&
    (section.lessons.length > 0 || section.labs.length > 0 || section.unitTest !== null);
  return (
    <Screen
      onBack={onBack}
      title={section?.book ? words.chapter(section.number, section.title) : section?.title}
      subtitle={section ? countsText(sectionCounts(section)) : undefined}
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
      {section && !filled ? (
        <EmptyState
          icon={BookOpen}
          title={words.sectionEmpty.title}
          body={words.sectionEmpty.body}
        />
      ) : null}
      {section && filled ? (
        <ChapterList
          section={section}
          onOpenLesson={onOpenLesson}
          onOpenChapterLab={onOpenChapterLab ?? (() => undefined)}
          onOpenUnitTest={onOpenUnitTest}
        />
      ) : null}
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
      onOpenChapterLab={(id) => router.push(learnRoutes.chapterLab(id))}
    />
  );
}
