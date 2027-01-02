// The learn screens in the development gallery, with mock data only. The player is mocked: a
// still frame with the username and the toolbar, since expo-video needs a device.
import { displayCode, type ImageUrlResponse } from '@ig-skool/shared';
import { Clock, VideoOff } from '@/ui/icons';
import type { ReactNode } from 'react';
import { formatClock } from '@/lib/format';
import type { ViewState } from '@/lib/viewState';
import { ChallengeRowView, PracticeCardView } from '@/features/practice';
import { PointsCellView, StreakCellView, rewardSamples, streakSamples } from '@/features/rewards';
import { strings } from '@/strings';
import { Slot, samplePictureUri, type GalleryEntry, type SlotSample } from '@/ui';
import { ExamPlanView } from './ExamPlanScreen';
import { PlayerToolbar } from '../components/PlayerToolbar';
import { VideoComing } from '../components/VideoComing';
import { VideoFrame, VideoLoading, VideoMessage, VideoStill } from '../components/VideoFrame';
import { bookKey, chapterKey, type OpenState } from '@/lib/openParts';
import type { LessonDetail, LessonTab } from '../model/lesson';
import { findLesson, findSection, type OutlineLesson } from '../model/outline';
import {
  sampleExamPlan,
  sampleId,
  sampleLabLesson,
  sampleComingSoonChapter,
  sampleLesson,
  sampleBooksOutline,
  sampleThreeBooksOutline,
  sampleTrainingOutline,
  sampleOutline,
  sampleUnitTestRow,
  sampleChapterOutline,
  sampleComingLesson,
  sampleRecapLesson,
  sampleRecapCardLesson,
  sampleCardLesson,
  sampleSoonLesson,
  sampleSoonLessonNoRecap,
  sampleSoonOutline,
} from '../model/samples';
import { ChapterLabView } from './ChapterLabScreen';
import { GoalView } from './GoalScreen';
import { LearnView } from './LearnScreen';
import { LessonView } from './LessonScreen';
import { miniPlayerGallery } from './miniPlayerGallery';
import { SaveButtonView } from '../components/SaveButton';
import { savedHits } from '../model/saved';
import { SavedView } from './SavedScreen';
import { SearchView } from './SearchScreen';
import { SectionView } from './SectionScreen';
import { storeLearnGallery } from './storeGallery';
import { watermarkGallery } from './watermarkGallery';

const noop = () => undefined;
const g = 'Learn';
const SAMPLE_PICTURE = '5b000000-0000-4000-8000-000000000001.png';
const picturedLesson: LessonDetail = {
  ...sampleLesson,
  notesMd: [
    'In a right triangle the side opposite the right angle is the hypotenuse.',
    `![A right triangle with its right angle at the bottom left](lesson-image:${SAMPLE_PICTURE})`,
    'By Pythagoras, $a^2 + b^2 = c^2$, where $c$ is the hypotenuse.',
  ].join('\n\n'),
};
const title = strings.home.greeting('Omar', 19);
const offline = { status: 'error', message: '', offline: true, retrying: false } as const;
const failed = {
  status: 'error',
  message: strings.errors.internal,
  offline: false,
  retrying: false,
} as const;

function MockPlayer({ played = 0.37 }: { played?: number }) {
  return (
    <>
      <VideoFrame>
        <VideoStill
          watermark="omar.k"
          time={`${formatClock(192)} / ${formatClock(520)}`}
          played={played}
        />
      </VideoFrame>
      <PlayerToolbar
        speed="1×"
        onSpeed={noop}
        captions={strings.learn.video.captionsOff}
        captionsOn={false}
        onCaptions={noop}
        onFullScreen={noop}
        length={strings.learn.video.duration(formatClock(520))}
      />
    </>
  );
}

function stats(lessonId: number): OutlineLesson | null {
  return findLesson(sampleOutline(), sampleId(lessonId))?.lesson ?? null;
}

function lesson(
  tab: LessonTab,
  options: {
    state?: ViewState<LessonDetail | null>;
    video?: ReactNode;
    stats?: OutlineLesson | null;
    files?: ReactNode;
    lab?: ReactNode;
    labCard?: ReactNode;
    labBeforeQuiz?: ReactNode;
    save?: ReactNode;
    notePictures?: ImageUrlResponse;
    context?: string;
    freshQuiz?: boolean;
  } = {},
) {
  return (
    <LessonView
      state={options.state ?? { status: 'ready', data: sampleLesson }}
      stats={options.stats === undefined ? stats(103) : options.stats}
      context={options.context ?? 'Number'}
      video={options.video ?? <MockPlayer />}
      tab={tab}
      onTab={noop}
      onBack={noop}
      onRetry={noop}
      onStartQuiz={noop}
      freshQuiz={options.freshQuiz ?? false}
      onOpenLesson={noop}
      files={options.files === null ? undefined : (options.files ?? files('ready'))}
      notePictures={options.notePictures}
      lab={options.lab}
      labCard={options.labCard}
      labBeforeQuiz={options.labBeforeQuiz}
      save={options.save ?? <SaveButtonView saved={false} onPress={noop} />}
    />
  );
}

function files(state: SlotSample) {
  return <Slot name="lessonFiles" lessonId={sampleId(101)} sample={state} />;
}

const completed: LessonDetail = {
  ...sampleLesson,
  id: sampleId(100),
  title: 'Fractions and decimals',
  summary: 'Convert between fractions, decimals and percentages.',
  watchedPct: 100,
  completedAt: '2026-12-01T17:10:00Z',
};

const learn = (state: Parameters<typeof LearnView>[0]['state'], openParts: OpenState = {}) => (
  <LearnView
    title={title}
    state={state}
    onRetry={noop}
    onOpenLesson={noop}
    onOpenSection={noop}
    onOpenChapterLab={noop}
    onOpenUnitTest={noop}
    openParts={openParts}
    rewards={[
      <StreakCellView key="streak" state={streakSamples.running} onOpen={noop} />,
      <PointsCellView key="points" rewards={rewardSamples.onTheWay} onOpen={noop} />,
    ]}
    challenge={<ChallengeRowView state={{ total: 5, answered: 0, right: 0 }} onOpen={noop} />}
    goal={{ state: { goal: 3, done: 2, reached: false, streak: 0 }, onOpen: noop }}
    exam={{ plan: sampleExamPlan, onOpen: noop }}
    onSearch={noop}
    saved={{ count: 3, onOpen: noop }}
    mistakes={<PracticeCardView count={4} onOpen={noop} />}
    onToggle={noop}
  />
);

const doneOutline = (() => {
  const o = sampleOutline();
  return { ...o, next: null };
})();

export const learnGallery: GalleryEntry[] = [
  ...storeLearnGallery,
  {
    id: 'learn-home',
    title: 'Learn, continue',
    group: g,
    render: () => learn({ status: 'ready', data: sampleOutline() }),
  },
  {
    id: 'learn-home-books',
    title: 'Learn, two books',
    group: g,
    render: () => learn({ status: 'ready', data: sampleBooksOutline() }),
  },
  {
    id: 'learn-home-three-books',
    title: 'Learn, Level 7, 8 and 9 from two subjects, each once (docs/adr/0118)',
    group: g,
    render: () => learn({ status: 'ready', data: sampleThreeBooksOutline() }),
  },
  {
    id: 'learn-home-three-books-open',
    title: 'Learn, Level 7 open: its chapters only',
    group: g,
    render: () =>
      learn(
        { status: 'ready', data: sampleThreeBooksOutline() },
        { [bookKey(sampleId(2), 0)]: true },
      ),
  },
  {
    id: 'learn-home-training',
    title: 'Learn, important chapters and the training exams open',
    group: g,
    render: () => {
      const data = sampleTrainingOutline();
      const open = [data.books[0]!.key, data.training!.key, chapterKey(sampleId(41))];
      return (
        <LearnView
          title={title}
          state={{ status: 'ready', data }}
          onRetry={noop}
          onOpenLesson={noop}
          onOpenSection={noop}
          openParts={Object.fromEntries(open.map((key) => [key, true as const]))}
        />
      );
    },
  },
  {
    id: 'learn-home-loading',
    title: 'Learn, loading',
    group: g,
    render: () => learn({ status: 'loading' }),
  },
  { id: 'learn-home-offline', title: 'Learn, offline', group: g, render: () => learn(offline) },
  {
    id: 'learn-home-locked',
    title: 'Learn, lessons locked',
    group: g,
    render: () => learn({ status: 'ready', data: sampleOutline(false) }),
  },
  {
    id: 'learn-home-all-done',
    title: 'Learn, every lesson done',
    group: g,
    render: () => learn({ status: 'ready', data: doneOutline }),
  },
  {
    id: 'learn-home-empty',
    title: 'Learn, no lessons yet',
    group: g,
    render: () =>
      learn({
        status: 'ready',
        data: {
          subjects: [],
          books: [],
          training: null,
          next: null,
          schoolYear: null,
          open: true,
          someOpen: false,
          lessonCount: 0,
        },
      }),
  },
  {
    id: 'learn-section',
    title: 'Section, lessons and the unit test (locked: 1 of 3 lessons done)',
    group: g,
    render: () => (
      <SectionView
        state={{
          status: 'ready',
          data: findSection(
            sampleOutline(true, [
              sampleUnitTestRow({
                attempts_used: 0,
                best_pct: null,
                status: 'not_started',
                lessons_done: 1,
                lessons_total: 3,
                locked: true,
              }),
            ]),
            sampleId(10),
          ),
        }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-unit-test-open',
    title: 'Section, unit test open (every lesson done, not started)',
    group: g,
    render: () => (
      <SectionView
        state={{ status: 'ready', data: findSection(sampleOutline(), sampleId(10)) }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-all-soon',
    title: 'Section, every lesson coming soon, with labs',
    group: g,
    render: () => (
      <SectionView
        state={{ status: 'ready', data: sampleComingSoonChapter() }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-unit-test-done',
    title: 'Section, unit test taken (best result, one attempt left)',
    group: g,
    render: () => (
      <SectionView
        state={{
          status: 'ready',
          data: findSection(
            sampleOutline(true, [
              sampleUnitTestRow({ attempts_used: 1, best_pct: 72.5, status: 'done' }),
            ]),
            sampleId(10),
          ),
        }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-unit-test-used',
    title: 'Section, unit test with no attempts left',
    group: g,
    render: () => (
      <SectionView
        state={{
          status: 'ready',
          data: findSection(
            sampleOutline(true, [
              sampleUnitTestRow({ attempts_used: 2, best_pct: 45, status: 'done' }),
            ]),
            sampleId(10),
          ),
        }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-loading',
    title: 'Section, loading',
    group: g,
    render: () => (
      <SectionView
        state={{ status: 'loading' }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  {
    id: 'learn-section-missing',
    title: 'Section, not found',
    group: g,
    render: () => (
      <SectionView
        state={{ status: 'ready', data: null }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
        onOpenChapterLab={noop}
      />
    ),
  },
  { id: 'lesson-notes', title: 'Lesson, notes', group: g, render: () => lesson('notes') },
  {
    id: 'lesson-notes-picture',
    title: 'Lesson, notes with a picture',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: picturedLesson },
        notePictures: {
          images: [{ ref: SAMPLE_PICTURE, url: samplePictureUri }],
          expires_at: '2099-01-01T00:00:00.000Z',
        },
      }),
  },
  {
    id: 'lesson-notes-card',
    title: 'Lesson, notes as a revision card: formula box and watch out',
    group: g,
    render: () => lesson('notes', { state: { status: 'ready', data: sampleCardLesson } }),
  },
  {
    id: 'lesson-quiz',
    title: 'Lesson, quiz, new questions each try',
    group: g,
    render: () =>
      lesson('quiz', {
        freshQuiz: true,
        labCard: <Slot name="labCard" slug="y8-1-3-square-cube-roots" sample="empty" />,
        labBeforeQuiz: <Slot name="labBeforeQuiz" slug="y8-1-3-square-cube-roots" sample="ready" />,
      }),
  },
  {
    id: 'lesson-quiz-same-questions',
    title: 'Lesson, quiz, same questions each try',
    group: g,
    render: () => lesson('quiz'),
  },
  {
    id: 'lesson-mistakes',
    title: 'Lesson, common mistakes',
    group: g,
    render: () => lesson('mistakes'),
  },
  {
    id: 'lesson-video-coming',
    title: 'Lesson, its video coming, with the recap below it',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: sampleComingLesson },
        video: <VideoComing recap={sampleComingLesson.recap} onOpenRecap={noop} />,
      }),
  },
  {
    id: 'lesson-recap',
    title: 'Recap item, the lessons it covers',
    group: g,
    render: () =>
      lesson('notes', { state: { status: 'ready', data: sampleRecapLesson }, stats: null }),
  },
  {
    id: 'lesson-recap-card',
    title: 'Recap item, notes as a revision card: Remember plain, watch out',
    group: g,
    render: () =>
      lesson('notes', { state: { status: 'ready', data: sampleRecapCardLesson }, stats: null }),
  },
  // docs/adr/0117: every lesson shown, the empty ones as coming soon.
  {
    id: 'learn-show-everything',
    title: 'Learn, every lesson shown: some and all coming soon',
    group: g,
    render: () =>
      learn(
        { status: 'ready', data: sampleSoonOutline() },
        {
          [bookKey(sampleId(1), 0)]: true,
          [chapterKey(sampleId(10))]: true,
          [chapterKey(sampleId(12))]: true,
        },
      ),
  },
  {
    id: 'learn-section-coming-soon',
    title: 'Chapter, every lesson coming soon',
    group: g,
    render: () => (
      <SectionView
        state={{ status: 'ready', data: findSection(sampleSoonOutline(), sampleId(12)) }}
        onBack={noop}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenUnitTest={noop}
      />
    ),
  },
  {
    id: 'lesson-coming-soon',
    title: 'Lesson, coming soon, with the recap',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: sampleSoonLesson },
        stats: null,
        files: null,
        video: <VideoComing recap={sampleSoonLesson.recap} onOpenRecap={noop} soon />,
      }),
  },
  {
    id: 'lesson-coming-soon-no-recap',
    title: 'Lesson, coming soon, back to the chapter',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: sampleSoonLessonNoRecap },
        stats: null,
        files: null,
        video: <VideoComing recap={null} onOpenRecap={noop} soon />,
      }),
  },
  {
    id: 'learn-books-collapsed',
    title: 'Learn, books collapsed',
    group: g,
    render: () => learn({ status: 'ready', data: sampleChapterOutline() }),
  },
  {
    id: 'learn-book-open',
    title: 'Learn, one book open, its chapters collapsed',
    group: g,
    render: () =>
      learn({ status: 'ready', data: sampleChapterOutline() }, { [bookKey(sampleId(1), 0)]: true }),
  },
  {
    id: 'learn-chapter-open',
    title: 'Learn, one chapter open: lessons, recap, chapter lab and exam',
    group: g,
    render: () =>
      learn(
        { status: 'ready', data: sampleChapterOutline() },
        { [bookKey(sampleId(1), 0)]: true, [chapterKey(sampleId(10))]: true },
      ),
  },
  {
    id: 'chapter-lab',
    title: 'Chapter lab, its lesson labs',
    group: g,
    render: () => (
      <ChapterLabView
        state={{ status: 'ready', data: findSection(sampleChapterOutline(), sampleId(10)) }}
        onBack={noop}
        onRetry={noop}
        carries={() => true}
        sample="ready"
      />
    ),
  },
  { id: 'lesson-files', title: 'Lesson, files', group: g, render: () => lesson('files') },
  {
    id: 'lesson-lab',
    title: 'Lesson, lab',
    group: g,
    render: () =>
      lesson('lab', {
        state: { status: 'ready', data: sampleLabLesson },
        context: 'Integers',
        lab: <Slot name="lessonLab" slug="y8-1-3-square-cube-roots" sample="ready" />,
        labCard: <Slot name="labCard" slug="y8-1-3-square-cube-roots" sample="ready" />,
      }),
  },
  {
    id: 'lesson-files-empty',
    title: 'Lesson, no files',
    group: g,
    render: () => lesson('files', { files: files('empty') }),
  },
  {
    id: 'lesson-complete',
    title: 'Lesson, complete',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: completed },
        stats: stats(100),
        video: <MockPlayer played={1} />,
      }),
  },
  {
    id: 'lesson-loading',
    title: 'Lesson, loading',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'loading' },
        video: (
          <VideoFrame>
            <VideoLoading />
          </VideoFrame>
        ),
      }),
  },
  {
    id: 'lesson-error',
    title: 'Lesson, failed',
    group: g,
    render: () =>
      lesson('notes', {
        state: failed,
        video: <VideoFrame>{null}</VideoFrame>,
      }),
  },
  {
    id: 'lesson-no-video',
    title: 'Lesson, video on its way',
    group: g,
    render: () =>
      lesson('quiz', {
        state: {
          status: 'ready',
          data: { ...sampleLesson, video: null, quiz: null, notesMd: '' },
        },
        stats: stats(104),
        video: (
          <VideoFrame>
            <VideoMessage icon={Clock} message={strings.learn.video.noVideo} />
          </VideoFrame>
        ),
      }),
  },
  {
    id: 'lesson-video-failed',
    title: 'Lesson, its video stopped, with Retry',
    group: g,
    render: () =>
      lesson('notes', {
        state: { status: 'ready', data: sampleLesson },
        stats: stats(38),
        video: (
          <VideoFrame>
            <VideoMessage
              icon={VideoOff}
              message={{ message: strings.learn.video.failed, code: displayCode('network') }}
              onRetry={noop}
            />
          </VideoFrame>
        ),
      }),
  },
  {
    id: 'learn-lines',
    title: 'Home, with its lines',
    group: g,
    render: () => (
      <LearnView
        title={title}
        state={{ status: 'ready', data: sampleOutline() }}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenSection={noop}
        goal={{ state: { goal: 3, done: 2, reached: false, streak: 2 }, onOpen: noop }}
        saved={{ count: 4, onOpen: noop }}
        onSearch={noop}
      />
    ),
  },
  ...([2, 3] as const).map((done) => ({
    id: done === 3 ? 'goal-reached' : 'goal-week',
    title: done === 3 ? 'This week, goal reached' : 'This week',
    group: g,
    render: () => (
      <GoalView
        state={{
          status: 'ready',
          data: { goal: 3, done, reached: done === 3, streak: done === 3 ? 4 : 0 },
        }}
        error={null}
        onGoal={noop}
        onRetry={noop}
        onBack={noop}
      />
    ),
  })),
  {
    id: 'lesson-saved',
    title: 'Lesson, saved to come back to',
    group: g,
    render: () =>
      lesson('notes', { stats: stats(104), save: <SaveButtonView saved onPress={noop} /> }),
  },
  ...([true, false] as const).map((some) => ({
    id: some ? 'saved-lessons' : 'saved-lessons-empty',
    title: some ? 'Saved lessons' : 'Saved lessons, none yet',
    group: g,
    render: () => (
      <SavedView
        state={{
          status: 'ready',
          data: savedHits(sampleOutline(), some ? [sampleId(103), sampleId(101)] : []),
        }}
        onRetry={noop}
        onOpen={noop}
        onBack={noop}
      />
    ),
  })),
  ...(
    [
      ['search-empty', 'Find a lesson', ''],
      ['search-hits', 'Find a lesson, with results', 'ratio'],
      ['search-none', 'Find a lesson, nothing found', 'giraffe'],
    ] as const
  ).map(([id, screenTitle, initial]) => ({
    id,
    title: screenTitle,
    group: g,
    render: () => (
      <SearchView
        state={{ status: 'ready', data: sampleOutline() }}
        initial={initial}
        onRetry={noop}
        onOpen={noop}
        onBack={noop}
      />
    ),
  })),
  ...watermarkGallery,
  ...miniPlayerGallery,
  ...(
    [
      ['exam-plan', 'School exam, the plan', { plan: sampleExamPlan, books: [] }],
      [
        'exam-plan-tight',
        'School exam, more lessons than days',
        { plan: { ...sampleExamPlan, daysLeft: 9, perDay: 3, tight: true }, books: [] },
      ],
      [
        'exam-plan-new',
        'School exam, choosing the day',
        { plan: null, books: ['Level 7', 'Level 8', 'Level 9'] },
      ],
    ] as const
  ).map(([id, title, data]) => ({
    id,
    group: 'Learn',
    title,
    render: () => (
      <ExamPlanView
        state={{ status: 'ready', data: { ...data, books: [...data.books] } }}
        now={new Date(2026, 11, 31)}
        saving={false}
        error={null}
        onSave={noop}
        onOpenLesson={noop}
        onRetry={noop}
        onBack={noop}
      />
    ),
  })),
];
