// One lesson: the video edge to edge at the top, the title, where the lesson stands, then one
// segmented control for Notes, Common mistakes, Lab, Quiz and Files (each when it has something;
// docs/adr/0112), which stays pinned at the top of the content while the notes scroll. A recap item
// shows its old notes and lab and the lessons it covers. With the
// mini player on, the video keeps playing in a corner while the kid reads below it (docs/adr/0073).
import { isAppError, type ImageUrlResponse } from '@ig-skool/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Hourglass, SearchX } from '@/ui/icons';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { assessmentRoutes, useFreshQuestions } from '@/features/assessments';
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
  slotShows,
  useSlotHasContent,
  TourTarget,
} from '@/ui';
import { CompletionCard } from '../components/CompletionCard';
import { MistakesPanel, NotesPanel, QuizPanel, RecapPanel } from '../components/LessonPanels';
import { LessonLayout } from '../components/LessonLayout';
import { LessonVideo } from '../components/LessonVideo';
import { SaveButton } from '../components/SaveButton';
import { VideoComing } from '../components/VideoComing';
import { VideoFrame, VideoLoading } from '../components/VideoFrame';
import { useLesson, useOutline } from '../hooks/useLearn';
import { useMiniPlayer, type FloatingTop } from '../hooks/useMiniPlayer';
import { usePlaybackAhead } from '../hooks/usePlayback';
import { idParam } from '@/lib/routeParams';
import { toViewState, type ViewState } from '@/lib/viewState';
import {
  completionSteps,
  isComingSoon,
  lessonTabs,
  type LessonDetail,
  type LessonTab,
} from '../model/lesson';
import { findLesson, lessonLocked, type OutlineLesson } from '../model/outline';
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
  /** The lesson's quiz draws new questions on each try; false while that is not known. */
  freshQuiz: boolean;
  /** Opens another lesson or recap item (a recap's lessons, a lesson's recap). */
  onOpenLesson: (lessonId: string) => void;
  /** Links to the pictures in the notes, when already at hand (the gallery). */
  notePictures?: ImageUrlResponse;
  /** Saves the lesson to come back to, or takes it off the list (docs/adr/0162). */
  save?: ReactNode;
  /** The Files tab: the lesson's attachments. Without it (none, or switched off) the tab is not shown. */
  files?: ReactNode;
  /** The Lab tab: the lesson's bundled lab. Without it (no lab in this app) the tab is not shown. */
  lab?: ReactNode;
  /** The highlighted way to the lab, and the line to it before the quiz (docs/adr/0199). */
  labCard?: ReactNode;
  labBeforeQuiz?: ReactNode;
  /** The mini player's layout (switch on); the gallery fixes it. */
  floating?: FloatingTop;
}

/** The tabs this lesson shows, labelled. */
function tabOptions(lesson: LessonDetail, files: boolean, lab: boolean) {
  return lessonTabs(lesson, { files, lab }).map((value) => ({
    value,
    label: strings.learn.tabs[value],
  }));
}

/**
 * A lesson with nothing in it yet (docs/adr/0117): one calm line and one way on. With a recap the
 * way on is the recap button above, in the video frame; without one, back to the chapter.
 */
function ComingSoonBody({ lesson, onBack }: { lesson: LessonDetail; onBack: () => void }) {
  const words = strings.learn.comingSoon;
  return (
    <EmptyState
      icon={Hourglass}
      title={words.title}
      body={words.body}
      actionLabel={lesson.recap ? undefined : words.back}
      onAction={lesson.recap ? undefined : onBack}
    />
  );
}

/** Title, summary and where the lesson stands: before the pinned row. */
function LessonLead(props: LessonViewProps & { lesson: LessonDetail; soon: boolean }) {
  const { lesson, stats, celebrate, soon } = props;
  return (
    <>
      <View style={styles.head}>
        <View style={styles.titleRow}>
          <Text variant="title" style={styles.title}>
            {lesson.title}
          </Text>
          {props.save ? <TourTarget id="lesson.save">{props.save}</TourTarget> : null}
        </View>
        {lesson.summary ? (
          <Text variant="bodyLarge" tone="textMuted">
            {lesson.summary}
          </Text>
        ) : null}
      </View>
      {soon ? null : lesson.kind === 'recap' ? (
        <RecapPanel covers={lesson.covers} onOpenLesson={props.onOpenLesson} />
      ) : (
        <TourTarget id="lesson.steps">
          <CompletionCard
            steps={completionSteps(lesson, stats)}
            gradePct={stats?.bestQuizPct ?? null}
            celebrate={celebrate}
          />
        </TourTarget>
      )}
      {props.labCard ? <TourTarget id="lesson.lab">{props.labCard}</TourTarget> : null}
    </>
  );
}

/** The open part of the lesson, under the pinned row. */
function LessonPart(props: LessonViewProps & { lesson: LessonDetail }) {
  const { lesson, stats, tab, files, lab } = props;
  return (
    <>
      {tab === 'notes' ? (
        <NotesPanel
          lessonId={lesson.id}
          kind={lesson.kind}
          notes={lesson.notesMd}
          pictures={props.notePictures}
        />
      ) : null}
      {tab === 'quiz' ? (
        <QuizPanel
          quiz={lesson.quiz}
          stats={stats}
          fresh={props.freshQuiz}
          onStart={props.onStartQuiz}
          before={props.labBeforeQuiz}
        />
      ) : null}
      {tab === 'mistakes' ? <MistakesPanel mistakes={lesson.mistakes} /> : null}
      {tab === 'files' ? files : null}
      {tab === 'lab' ? lab : null}
    </>
  );
}

export function LessonView(props: LessonViewProps) {
  const { state, context, video, onBack, onRetry, tab, onTab, files, lab } = props;
  const words = strings.learn;
  const lesson = state.status === 'ready' ? state.data : null;
  const soon = lesson ? isComingSoon(lesson, { lab: Boolean(lab) }) : false;
  return (
    <LessonLayout
      onBack={onBack}
      context={context}
      top={video}
      floating={props.floating}
      lead={lesson ? <LessonLead {...props} lesson={lesson} soon={soon} /> : undefined}
      pinned={
        lesson && !soon ? (
          <TourTarget id="lesson.parts">
            <Segmented
              options={tabOptions(lesson, Boolean(files), Boolean(lab))}
              value={tab}
              onChange={onTab}
              accessibilityLabel={words.tabsLabel}
            />
          </TourTarget>
        ) : undefined
      }
      testID="lesson-screen"
    >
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
      {lesson && soon ? <ComingSoonBody lesson={lesson} onBack={onBack} /> : null}
      {lesson && !soon ? <LessonPart {...props} lesson={lesson} /> : null}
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
  const miniOn = useFeature('mini_player');
  const mini = useMiniPlayer(miniOn);
  const filesShown = useSlotHasContent('lessonFiles', { lessonId: filesOn ? lessonId : '' });

  const found = outline.data ? findLesson(outline.data, lessonId) : null;
  const open = found?.lesson;
  usePlaybackAhead(lessonId, !!open && open.state !== 'locked' && !open.comingSoon);
  const base = lessonId ? toViewState(lesson) : null;
  const notFound =
    !base ||
    (base.status === 'error' && isAppError(lesson.error) && lesson.error.code === 'not_found');
  const state: ViewState<LessonDetail | null> = notFound
    ? { status: 'ready', data: null }
    : (base ?? { status: 'loading' });
  const detail = lesson.data;
  const freshQuiz = useFreshQuestions(detail?.quiz?.id);
  const labSlug = detail?.labSlug ?? null;
  const labShown = labSlug !== null && slotShows('lessonLab', { slug: labSlug });
  const soon = detail ? isComingSoon(detail, { lab: labShown }) : false;
  // A lesson coming soon may have a video row that is not ready yet: its frame says coming soon.
  const video = detail ? (
    detail.kind === 'lesson' && (detail.video === null || soon) ? (
      <VideoComing
        recap={detail.recap}
        onOpenRecap={(id) => router.push(learnRoutes.lesson(id))}
        soon={soon}
      />
    ) : (
      <LessonVideo
        lessonId={detail.id}
        ready={detail.video?.status === 'ready'}
        locked={lessonLocked(outline.data, detail.id)}
        durationS={detail.video?.durationS ?? null}
        lastPositionS={detail.lastPositionS}
        floating={miniOn ? mini.video : undefined}
      />
    )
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
      tab={tab === 'files' && !filesShown ? 'notes' : tab}
      onTab={setTab}
      floating={miniOn ? mini.layout : undefined}
      celebrate={celebrate}
      onBack={() => (router.canGoBack() ? router.back() : router.replace(learnRoutes.home))}
      onRetry={() => void lesson.refetch()}
      onStartQuiz={(id) => router.push(assessmentRoutes.quiz(id))}
      freshQuiz={freshQuiz}
      onOpenLesson={(id) => router.push(learnRoutes.lesson(id))}
      save={detail ? <SaveButton lessonId={detail.id} /> : undefined}
      files={filesShown ? <Slot name="lessonFiles" lessonId={lessonId} /> : undefined}
      labCard={labSlug && labShown ? <Slot name="labCard" slug={labSlug} /> : undefined}
      labBeforeQuiz={labSlug && labShown ? <Slot name="labBeforeQuiz" slug={labSlug} /> : undefined}
      lab={labSlug && labShown ? <Slot name="lessonLab" slug={labSlug} /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  head: { gap: space(2) },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space(2) },
  title: { flex: 1 },
});
