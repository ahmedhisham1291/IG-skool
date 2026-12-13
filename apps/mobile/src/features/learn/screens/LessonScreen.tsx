// One lesson: the video edge to edge at the top, the title, where the lesson stands, then one
// segmented control for Notes, Quiz, Exam, Files and, when the app carries one, Lab.
import { isAppError, type ImageUrlResponse } from '@ig-skool/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SearchX } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { assessmentRoutes } from '@/features/assessments';
import { useFeature } from '@/lib/featureSwitches';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Segmented,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  Text,
  space,
  Slot,
  hasSlot,
  slotShows,
} from '@/ui';
import { CompletionCard } from '../components/CompletionCard';
import { ExamPanel, NotesPanel, QuizPanel } from '../components/LessonPanels';
import { LessonLayout } from '../components/LessonLayout';
import { LessonVideo } from '../components/LessonVideo';
import { VideoFrame, VideoLoading } from '../components/VideoFrame';
import { useLesson, useOutline } from '../hooks/useLearn';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import { LESSON_TABS, completionSteps, type LessonDetail, type LessonTab } from '../model/lesson';
import { findLesson, type OutlineLesson } from '../model/outline';
import { learnRoutes } from '../model/routes';

export interface LessonViewProps {
  /** Ready with null: no such lesson for this kid. */
  state: ViewState<LessonDetail | null>;
  /** Grades and attempts from the outline; null while it loads. */
  stats: OutlineLesson | null;
  context?: string;
  /** The player, or its stand-in in the gallery. */
  video: ReactNode;
  tab: LessonTab;
  onTab: (tab: LessonTab) => void;
  /** Completed during this visit: the arc closes once. */
  celebrate?: boolean;
  onBack: () => void;
  onRetry: () => void;
  onStartQuiz: (assessmentId: string) => void;
  onStartExam: (assessmentId: string) => void;
  /** Links to the pictures in the notes, when already at hand (the gallery). */
  notePictures?: ImageUrlResponse;
  /** The Files tab: the lesson's attachments. Without it (switched off) the tab is not shown. */
  files?: ReactNode;
  /** The Lab tab: the lesson's bundled lab. Without it (no lab in this app) the tab is not shown. */
  lab?: ReactNode;
}

const TAB_OPTIONS = LESSON_TABS.map((value) => ({ value, label: strings.learn.tabs[value] }));

/** The tabs this lesson shows: Files and Lab only when they have something to show. */
function tabOptions(files: boolean, lab: boolean) {
  return TAB_OPTIONS.filter(
    (option) => (option.value !== 'files' || files) && (option.value !== 'lab' || lab),
  );
}

function LessonBody(props: LessonViewProps & { lesson: LessonDetail }) {
  const { lesson, stats, tab, onTab, celebrate, files, lab } = props;
  return (
    <>
      <View style={styles.head}>
        <Text variant="title">{lesson.title}</Text>
        {lesson.summary ? (
          <Text variant="bodyLarge" tone="textMuted">
            {lesson.summary}
          </Text>
        ) : null}
      </View>
      <CompletionCard
        steps={completionSteps(lesson, stats)}
        gradePct={stats?.bestExamPct ?? null}
        celebrate={celebrate}
      />
      <Segmented
        options={tabOptions(Boolean(files), Boolean(lab))}
        value={tab}
        onChange={onTab}
        accessibilityLabel={strings.learn.tabsLabel}
      />
      {tab === 'notes' ? (
        <NotesPanel lessonId={lesson.id} notes={lesson.notesMd} pictures={props.notePictures} />
      ) : null}
      {tab === 'quiz' ? (
        <QuizPanel quiz={lesson.quiz} stats={stats} onStart={props.onStartQuiz} />
      ) : null}
      {tab === 'exam' ? (
        <ExamPanel exam={lesson.exam} stats={stats} onStart={props.onStartExam} />
      ) : null}
      {tab === 'files' ? files : null}
      {tab === 'lab' ? lab : null}
    </>
  );
}

export function LessonView(props: LessonViewProps) {
  const { state, context, video, onBack, onRetry } = props;
  const words = strings.learn;
  return (
    <LessonLayout onBack={onBack} context={context} top={video} testID="lesson-screen">
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <Skeleton width="70%" height={28} />
          <SkeletonText lines={2} />
          <Skeleton height={44} />
          <SkeletonText lines={5} />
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
      {state.status === 'ready' && !state.data ? (
        <EmptyState
          icon={SearchX}
          title={words.notFound.title}
          body={words.notFound.body}
          actionLabel={words.backToLearn}
          onAction={onBack}
        />
      ) : null}
      {state.status === 'ready' && state.data ? (
        <LessonBody {...props} lesson={state.data} />
      ) : null}
    </LessonLayout>
  );
}

/** True once the lesson turns complete after it was opened incomplete. */
function useCelebrate(detail: LessonDetail | undefined): boolean {
  const [startedDone, setStartedDone] = useState<boolean | null>(null);
  if (detail && startedDone === null) setStartedDone(detail.completedAt !== null);
  return startedDone === false && detail?.completedAt != null;
}

export function LessonScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const lessonId = idParam(params.id) ?? '';
  const lesson = useLesson(lessonId);
  const outline = useOutline();
  const [tab, setTab] = useState<LessonTab>('notes');
  const celebrate = useCelebrate(lesson.data);
  const filesOn = useFeature('attachments');

  const found = outline.data ? findLesson(outline.data, lessonId) : null;
  const base = lessonId ? toViewState(lesson) : null;
  const notFound =
    !base ||
    (base.status === 'error' && isAppError(lesson.error) && lesson.error.code === 'not_found');
  const state: ViewState<LessonDetail | null> = notFound
    ? { status: 'ready', data: null }
    : (base ?? { status: 'loading' });
  const detail = lesson.data;
  const labSlug = detail?.labSlug ?? null;
  const video = detail ? (
    <LessonVideo
      lessonId={detail.id}
      ready={detail.video?.status === 'ready'}
      locked={outline.data ? !outline.data.open : false}
      durationS={detail.video?.durationS ?? null}
      lastPositionS={detail.lastPositionS}
    />
  ) : (
    // When the lesson fails, the page below says so once, with Retry; the frame stays quiet.
    <VideoFrame>{state.status === 'error' ? null : <VideoLoading />}</VideoFrame>
  );

  return (
    <LessonView
      state={state}
      stats={found?.lesson ?? null}
      context={found?.section.title}
      video={video}
      tab={tab}
      onTab={setTab}
      celebrate={celebrate}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
      onRetry={() => void lesson.refetch()}
      onStartQuiz={(id) => router.push(assessmentRoutes.quiz(id))}
      onStartExam={(id) => router.push(assessmentRoutes.exam(id))}
      files={
        filesOn && lessonId && hasSlot('lessonFiles') ? (
          <Slot name="lessonFiles" lessonId={lessonId} />
        ) : undefined
      }
      lab={
        labSlug && slotShows('lessonLab', { slug: labSlug }) ? (
          <Slot name="lessonLab" slug={labSlug} />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({ head: { gap: space(2) } });
