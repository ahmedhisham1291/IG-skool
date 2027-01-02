// The kid's home: the Continue card, then the books (Level 7, 8, 9) and their chapters, each
// collapsible and closed until the kid opens it; what is open is remembered on the device
// (docs/adr/0112). An open chapter lists its lessons, recaps, chapter lab and chapter exam; its
// title enters the chapter screen. Only what is open is drawn. The top level is the books and
// nothing else, each once, from every subject (docs/adr/0118): no subject title is a heading.
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { BookOpen, Bookmark, Search } from '@/ui/icons';
import { View } from 'react-native';
import { assessmentRoutes } from '@/features/assessments';
import { useCurrentName, useCurrentUserId } from '@/features/auth';
import { ChallengeRow, PlacementRow, PracticeCard } from '@/features/practice';
import { PointsCell, StreakCell } from '@/features/rewards';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Notice,
  Row,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  StatStrip,
  radius,
  Disclosure,
  TourTarget,
} from '@/ui';
import { ContinueCard } from '../components/ContinueCard';
import { ChapterList } from '../components/ChapterList';
import { ExamRow } from '../components/ExamRow';
import { GoalCell } from '../components/GoalCell';
import { CountsArc, countsText, ImportantBadge } from '../components/OutlineRows';
import { TrainingExams } from '../components/TrainingExams';
import { sectionCounts, sumCounts } from '../model/chapter';
import { useOpenParts } from '@/lib/openPartsStore';
import { chapterKey, isOpen, type OpenState } from '@/lib/openParts';
import { useExamPlan } from '../hooks/useExamPlan';
import { useGoalState } from '../hooks/useGoal';
import { useOutline } from '../hooks/useLearn';
import { useSavedLessons } from '../hooks/useSaved';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import type { ExamPlan } from '../model/examPlan';
import { finishedAt, type GoalState } from '../model/goal';
import type { Outline, OutlineSection } from '../model/outline';
import { placementBooks } from '../model/placementBooks';
import { learnRoutes } from '../model/routes';

/** Until this many lessons are finished the home offers the placement test. */
const NEW_KID_LESSONS = 5;

export interface LearnViewProps {
  title: string;
  state: ViewState<Outline>;
  onRetry: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenSection: (sectionId: string) => void;
  /** Opens the search; left out, there is no line for it. */
  onSearch?: () => void;
  /** The week's goal; left out until it is known. */
  goal?: { state: GoalState; onOpen: () => void };
  /** The figures beside the week's goal: the streak and the points (docs/adr/0170, 0171). */
  rewards?: ReactNode;
  /** The placement test for a new kid (docs/adr/0176), and the daily challenge (0172). */
  placement?: ReactNode;
  challenge?: ReactNode;
  /** The school exam; a null plan offers to make one, left out there is no line. */
  exam?: { plan: ExamPlan | null; onOpen: () => void };
  /** How many lessons the kid saved, and where they are; none, no line. */
  saved?: { count: number; onOpen: () => void };
  /** The highlighted card of quiz questions to put right (docs/adr/0160, 0168); none, no card. */
  mistakes?: ReactNode;
  /** The chapter lab and the chapter exam; the gallery and some tests leave them out. */
  onOpenChapterLab?: (sectionId: string) => void;
  onOpenUnitTest?: (assessmentId: string) => void;
  /** The open books and chapters; all closed when left out. */
  openParts?: OpenState;
  onToggle?: (key: string) => void;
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

const noop = () => undefined;

function Chapter({
  section,
  props,
}: {
  section: OutlineSection;
  props: Omit<LearnViewProps, 'title' | 'state'>;
}) {
  const words = strings.learn;
  const title = words.chapter(section.number, section.title);
  const key = chapterKey(section.id);
  const counts = sectionCounts(section);
  return (
    <Disclosure
      level="chapter"
      title={title}
      subtitle={section.locked ? words.lockedLesson : countsText(counts)}
      trailing={section.locked ? null : <CountsArc title={title} counts={counts} />}
      badge={section.important ? { chip: <ImportantBadge />, words: words.important } : undefined}
      open={isOpen(props.openParts ?? {}, key)}
      onToggle={() => props.onToggle?.(key)}
      onEnter={() => props.onOpenSection(section.id)}
      testID={`section-${section.id}`}
    >
      <ChapterList
        section={section}
        onOpenLesson={props.onOpenLesson}
        onOpenChapterLab={props.onOpenChapterLab ?? noop}
        onOpenUnitTest={props.onOpenUnitTest ?? noop}
      />
    </Disclosure>
  );
}

function OutlineBody(props: Omit<LearnViewProps, 'title' | 'state'> & { outline: Outline }) {
  const { outline, onOpenLesson, onRetry } = props;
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
  return (
    <>
      {outline.open || outline.next ? (
        <TourTarget id="learn.continue">
          <ContinueCard target={outline.next} onOpen={onOpenLesson} />
        </TourTarget>
      ) : null}
      {props.mistakes}
      {outline.open ? null : (
        <Notice message={outline.someOpen ? words.lockedSomeNotice : words.lockedNotice} />
      )}
      {props.goal ? (
        <TourTarget id="learn.figures">
          <StatStrip>
            {props.rewards}
            <GoalCell {...props.goal} />
          </StatStrip>
        </TourTarget>
      ) : null}
      {props.placement || props.challenge || props.exam || props.onSearch || props.saved ? (
        <View>
          {props.placement}
          {props.challenge}
          {props.exam ? (
            <TourTarget id="learn.exam">
              <ExamRow {...props.exam} />
            </TourTarget>
          ) : null}
          {props.onSearch ? (
            <TourTarget id="learn.search">
              <Row
                icon={Search}
                title={words.search.title}
                onPress={props.onSearch}
                last
                testID="search-row"
              />
            </TourTarget>
          ) : null}
          {props.saved && props.saved.count > 0 ? (
            <Row
              icon={Bookmark}
              title={words.saved.title}
              subtitle={words.saved.count(props.saved.count)}
              onPress={props.saved.onOpen}
              last
              testID="saved-row"
            />
          ) : null}
        </View>
      ) : null}
      {outline.books.map((book, i) => {
        const counts = sumCounts(book.sections.map(sectionCounts));
        return (
          <TourTarget key={book.key} id={i === 0 ? 'learn.books' : undefined}>
            <Disclosure
              level="book"
              title={book.title}
              subtitle={countsText(counts)}
              trailing={<CountsArc title={book.title} counts={counts} />}
              open={isOpen(props.openParts ?? {}, book.key)}
              onToggle={() => props.onToggle?.(book.key)}
              testID={`book-${book.title}`}
            >
              <View>
                {book.sections.map((section) => (
                  <Chapter key={section.id} section={section} props={props} />
                ))}
              </View>
            </Disclosure>
          </TourTarget>
        );
      })}
      {outline.training ? (
        <TrainingExams
          book={outline.training}
          open={isOpen(props.openParts ?? {}, outline.training.key)}
          onToggle={props.onToggle}
          onOpenExam={props.onOpenUnitTest ?? noop}
        />
      ) : null}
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
  const saved = useSavedLessons(outline.data);
  const week = useGoalState(outline.data);
  const plan = useExamPlan(outline.data);
  const { open, toggle } = useOpenParts(useCurrentUserId());
  return (
    <LearnView
      title={strings.home.greeting(name, new Date().getHours())}
      state={toViewState(outline)}
      onRetry={() => void outline.refetch()}
      onOpenLesson={(id) => router.push(learnRoutes.lesson(id))}
      onOpenSection={(id) => router.push(learnRoutes.section(id))}
      onOpenChapterLab={(id) => router.push(learnRoutes.chapterLab(id))}
      onOpenUnitTest={(id) => router.push(assessmentRoutes.exam(id))}
      openParts={open}
      onToggle={toggle}
      goal={week ? { state: week, onOpen: () => router.push(learnRoutes.goal) } : undefined}
      saved={{
        count: saved.length,
        onOpen: () => router.push(learnRoutes.saved),
      }}
      onSearch={() => router.push(learnRoutes.search)}
      mistakes={<PracticeCard />}
      rewards={[<StreakCell key="streak" />, <PointsCell key="points" />]}
      placement={
        outline.data &&
        finishedAt(outline.data).length < NEW_KID_LESSONS &&
        placementBooks(outline.data).length > 0 ? (
          <PlacementRow newOnly />
        ) : null
      }
      challenge={<ChallengeRow />}
      exam={plan === undefined ? undefined : { plan, onOpen: () => router.push(learnRoutes.exam) }}
    />
  );
}
