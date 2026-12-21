// The lessons of one section for one child: status and lesson grade, then the unit test (W66c).
import type { LessonProgressRow, SectionProgressRow, UnitTestProgressRow } from '@ig-skool/shared';
import {
  BookOpen,
  CircleCheck,
  CircleDashed,
  CirclePlay,
  ClipboardCheck,
  Hourglass,
} from 'lucide-react-native';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Row, Screen, SkeletonGroup, SkeletonRow } from '@/ui';
import { useBack } from '../hooks/useBack';
import {
  useComingSoon,
  useKid,
  useKidLessons,
  useKidPlacements,
  useKidSections,
  useKidUnitTests,
} from '../hooks/useFamily';
import {
  chapterPlace,
  lessonGrade,
  lessonStatus,
  lessonsOf,
  unitTestGrade,
} from '../model/progress';
import { familyRoutes } from '../model/routes';
import { kidName } from '../model/summary';

const words = strings.family.lesson;

const STATUS_ICON = {
  completed: CircleCheck,
  in_progress: CirclePlay,
  not_started: CircleDashed,
} as const;

export interface SectionViewProps {
  title: string;
  subtitle: string;
  state: ViewState<LessonProgressRow[]>;
  onRetry: () => void;
  onBack: () => void;
  /** The section's end-of-unit test with the child's result, when it has one. */
  unitTest?: UnitTestProgressRow | null;
  /** Lessons with nothing in them yet, shown quietly (docs/adr/0117); none when left out. */
  comingSoon?: ReadonlySet<string>;
}

/** A lesson with nothing in it yet: quiet, no status and no grade (docs/adr/0117). */
function SoonRow({ lesson, last }: { lesson: LessonProgressRow; last: boolean }) {
  return (
    <Row
      icon={Hourglass}
      title={lesson.lesson_title}
      subtitle={words.comingSoon}
      quiet
      accessibilityLabel={`${lesson.lesson_title}, ${words.comingSoon}`}
      last={last}
    />
  );
}

function UnitTestResult({ row }: { row: UnitTestProgressRow }) {
  const inProgress = row.status === 'in_progress';
  // A test with lessons left does not open for the child (W81); an open attempt may finish.
  const line =
    row.locked && !inProgress
      ? words.unitTestLocked
      : words.unitTest(row.attempts_used, row.max_attempts, inProgress);
  const grade = unitTestGrade(row);
  return (
    <Row
      icon={ClipboardCheck}
      title={row.title}
      subtitle={line}
      value={grade}
      accessibilityLabel={[row.title, line, grade].filter(Boolean).join(', ')}
      last
      testID="kid-section-unit-test"
    />
  );
}

export function SectionView({
  title,
  subtitle,
  state,
  onRetry,
  onBack,
  unitTest,
  comingSoon,
}: SectionViewProps) {
  return (
    <Screen testID="kid-section" title={title} subtitle={subtitle} onBack={onBack}>
      {state.status === 'loading' ? (
        <SkeletonGroup>
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow last />
        </SkeletonGroup>
      ) : null}
      {state.status === 'error' ? (
        <ErrorState
          message={state.message}
          offline={state.offline}
          onRetry={onRetry}
          retrying={state.retrying}
        />
      ) : null}
      {state.status === 'ready' && state.data.length === 0 ? (
        <EmptyState icon={BookOpen} title={words.noLessons.title} body={words.noLessons.body} />
      ) : null}
      {state.status === 'ready' && state.data.length > 0 ? (
        <View>
          {state.data.map((lesson, i) => {
            if (comingSoon?.has(lesson.lesson_id))
              return (
                <SoonRow
                  key={lesson.lesson_id}
                  lesson={lesson}
                  last={i === state.data.length - 1 && !unitTest}
                />
              );
            const grade = lessonGrade(lesson);
            return (
              <Row
                key={lesson.lesson_id}
                icon={STATUS_ICON[lesson.status]}
                title={lesson.lesson_title}
                subtitle={lessonStatus(lesson)}
                value={grade}
                accessibilityLabel={[
                  lesson.lesson_title,
                  lessonStatus(lesson),
                  grade ? `${words.grade} ${grade}` : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
                last={i === state.data.length - 1 && !unitTest}
              />
            );
          })}
          {unitTest ? <UnitTestResult row={unitTest} /> : null}
        </View>
      ) : null}
    </Screen>
  );
}

export function SectionScreen({ kidId, sectionId }: { kidId: string; sectionId: string }) {
  const back = useBack(familyRoutes.kid(kidId));
  const kid = useKid(kidId);
  const sections = useKidSections(kidId);
  const lessons = useKidLessons(kidId);
  const placements = useKidPlacements(kidId);
  const unitTests = useKidUnitTests(kidId);
  const comingSoon = useComingSoon();
  const section: SectionProgressRow | undefined = sections.data?.find(
    (row) => row.section_id === sectionId,
  );
  const rows =
    lessons.data && placements.data
      ? lessonsOf(lessons.data, sectionId, placements.data)
      : undefined;
  return (
    <SectionView
      title={section ? chapterPlace(section) : ''}
      subtitle={kid.kid ? kidName(kid.kid) : ''}
      state={toViewState({ ...lessons, error: lessons.error ?? placements.error, data: rows })}
      onRetry={() => {
        void lessons.refetch();
        void placements.refetch();
      }}
      onBack={back}
      unitTest={unitTests.data?.find((row) => row.section_id === sectionId) ?? null}
      comingSoon={comingSoon.data}
    />
  );
}
