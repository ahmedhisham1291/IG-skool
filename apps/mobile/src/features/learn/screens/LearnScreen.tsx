// The kid's home: the Continue card, then the books (Learner 7, 8, 9) and their chapters, each
// collapsible and closed until the kid opens it; what is open is remembered on the device
// (docs/adr/0112). An open chapter lists its lessons, recaps, chapter lab and chapter exam; its
// title enters the chapter screen. Only what is open is drawn.
import { groupByBook } from '@ig-skool/shared';
import { useRouter } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import { View } from 'react-native';
import { assessmentRoutes } from '@/features/assessments';
import { useCurrentName, useCurrentUserId } from '@/features/auth';
import { strings } from '@/strings';
import {
  EmptyState,
  ErrorState,
  Notice,
  Screen,
  Skeleton,
  SkeletonGroup,
  SkeletonRow,
  Arc,
  radius,
} from '@/ui';
import { ContinueCard } from '../components/ContinueCard';
import { ChapterList } from '../components/ChapterList';
import { Disclosure } from '../components/Disclosure';
import { useOpenParts } from '../hooks/openStore';
import { bookKey, chapterKey, isOpen, type OpenState } from '../model/collapse';
import { useOutline } from '../hooks/useLearn';
import { useRefreshOnFocus } from '@/lib/refreshOnFocus';
import { toViewState, type ViewState } from '@/lib/viewState';
import type { Outline, OutlineSection } from '../model/outline';
import { learnRoutes } from '../model/routes';

export interface LearnViewProps {
  title: string;
  state: ViewState<Outline>;
  onRetry: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenSection: (sectionId: string) => void;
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

function progressArc(title: string, done: number, total: number) {
  return (
    <Arc
      progress={done / Math.max(1, total)}
      size={32}
      accessibilityLabel={strings.learn.sectionArc(title)}
    />
  );
}

function Chapter({
  section,
  props,
}: {
  section: OutlineSection;
  props: Omit<LearnViewProps, 'title' | 'state'>;
}) {
  const words = strings.learn;
  const title = section.book ? words.chapter(section.number, section.title) : section.title;
  const key = chapterKey(section.id);
  return (
    <Disclosure
      level="chapter"
      title={title}
      subtitle={
        section.locked
          ? words.lockedLesson
          : words.sectionSubtitle(section.lessonsCompleted, section.lessonsTotal)
      }
      trailing={
        section.locked ? null : progressArc(title, section.lessonsCompleted, section.lessonsTotal)
      }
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
  const several = outline.subjects.length > 1;
  return (
    <>
      {outline.open ? (
        <ContinueCard target={outline.next} onOpen={onOpenLesson} />
      ) : (
        <Notice message={words.lockedNotice} />
      )}
      {outline.subjects.flatMap((subject) =>
        groupByBook(subject.sections).map((group) => {
          const heading = group.book ?? (several ? subject.title : words.sections);
          const key = bookKey(subject.id, group.book);
          const done = group.units.reduce((n, u) => n + u.lessonsCompleted, 0);
          const total = group.units.reduce((n, u) => n + u.lessonsTotal, 0);
          return (
            <Disclosure
              key={key}
              level="book"
              title={heading}
              subtitle={words.outline.bookValue(done, total)}
              trailing={progressArc(heading, done, total)}
              open={isOpen(props.openParts ?? {}, key)}
              onToggle={() => props.onToggle?.(key)}
              testID={`book-${subject.id}-${group.book ?? ''}`}
            >
              <View>
                {group.units.map((section) => (
                  <Chapter key={section.id} section={section} props={props} />
                ))}
              </View>
            </Disclosure>
          );
        }),
      )}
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
    />
  );
}
