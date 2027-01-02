// The practice screens in the development gallery, with mock data only.
import type { GalleryEntry } from '@/ui';
import { Screen } from '@/ui';
import { strings } from '@/strings';
import { assessmentSamples, QuizView } from '@/features/assessments';
import { ChallengeRowView } from '../components/ChallengeRow';
import { LessonLink } from '../components/LessonLink';
import { PracticeCardView } from '../components/PracticeCard';
import { ChallengeDoneView, ChallengeEmptyView } from './ChallengeScreen';
import { mistakeChaptersSample, placementSample } from '../model/samples';
import { PlacementIntro, PlacementResult } from './PlacementScreen';
import { PracticeDoneView } from './PracticeScreen';
import { PracticeEmptyView, PracticeStartView } from './PracticeStart';

const noop = () => undefined;
const group = 'Practice';

export const practiceGallery: GalleryEntry[] = [
  {
    id: 'practice-card',
    group,
    title: 'Home card',
    render: () => (
      <Screen title={strings.home.greeting('Omar', 19)}>
        <PracticeCardView count={4} onOpen={noop} />
      </Screen>
    ),
  },
  {
    id: 'practice-start',
    group,
    title: 'What it is, and the chapters to choose from',
    render: () => <PracticeStartView rows={mistakeChaptersSample} onBegin={noop} onClose={noop} />,
  },
  {
    id: 'practice-question',
    group,
    title: 'A question with the way to its lesson',
    render: () => (
      <QuizView
        title={strings.practice.title}
        source={<LessonLink title="Circumference of a circle" onOpen={noop} />}
        question={assessmentSamples.SAMPLE_QUESTIONS[0]!}
        number={1}
        total={4}
        answered={0}
        draft={{ choice: 'b' }}
        result={undefined}
        keyboard={false}
        onSelect={noop}
        onChangeText={noop}
        onKey={noop}
        onKeyboard={noop}
        onCheck={noop}
        checking={false}
        error={null}
        isLast={false}
        onNext={noop}
        onFinish={noop}
        onClose={noop}
      />
    ),
  },
  {
    id: 'practice-done-some',
    group,
    title: 'Round finished, some left',
    render: () => <PracticeDoneView right={3} total={5} more onAnother={noop} onClose={noop} />,
  },
  {
    id: 'practice-done-all',
    group,
    title: 'Round finished, all put right',
    render: () => (
      <PracticeDoneView right={5} total={5} more={false} onAnother={noop} onClose={noop} />
    ),
  },
  {
    id: 'challenge-rows',
    group,
    title: 'Daily challenge on the home',
    render: () => (
      <Screen title="Hello, Omar">
        <ChallengeRowView state={{ total: 5, answered: 0, right: 0 }} onOpen={noop} />
        <ChallengeRowView state={{ total: 5, answered: 2, right: 2 }} onOpen={noop} />
        <ChallengeRowView state={{ total: 5, answered: 5, right: 4 }} onOpen={noop} />
      </Screen>
    ),
  },
  {
    id: 'challenge-done',
    group,
    title: 'Daily challenge finished',
    render: () => <ChallengeDoneView right={4} total={5} onClose={noop} />,
  },
  {
    id: 'challenge-empty',
    group,
    title: 'Too few finished lessons for a challenge',
    render: () => <ChallengeEmptyView onClose={noop} />,
  },
  {
    id: 'placement-intro',
    group,
    title: 'Placement test, choosing a book',
    render: () => (
      <PlacementIntro
        books={[
          { title: 'Level 8', chapters: 16 },
          { title: 'Level 9', chapters: 12 },
          { title: 'Level 7', chapters: 5 },
        ]}
        open={null}
        starting={false}
        error={null}
        onBegin={noop}
        onClose={noop}
      />
    ),
  },
  {
    id: 'placement-result',
    group,
    title: 'Placement test, the result',
    render: () => (
      <PlacementResult
        begin={placementSample.filter((r) => r.is_correct === false)}
        known={placementSample.filter((r) => r.is_correct === true)}
        onOpenChapter={noop}
        onAgain={noop}
        onClose={noop}
      />
    ),
  },
  {
    id: 'practice-empty',
    group,
    title: 'Nothing to put right',
    render: () => <PracticeEmptyView onClose={noop} />,
  },
];
