// The lessons of one section for one child: status and lesson grade, then the unit test (W66c).
import {
  chapterNumber,
  isComingSoonLesson,
  type LessonProgressRow,
  type SectionProgressRow,
  type UnitTestProgressRow,
} from '@ig-skool/shared';
import {
  Award,
  BookOpen,
  CircleCheck,
  CircleDashed,
  CirclePlay,
  ClipboardCheck,
  Hourglass,
} from '@/ui/icons';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { CertificateSheet, latest } from '@/features/rewards';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Row, Screen, SkeletonGroup, SkeletonRow, Slot } from '@/ui';
import { useBack } from '../hooks/useBack';
import {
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
  /** Opens the certificate of a finished chapter; left out before that. */
  onCertificate?: () => void;
  /** The labs of these lessons (docs/adr/0199). */
  labs?: ReactNode;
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
  onCertificate,
  labs,
}: SectionViewProps) {
  return (
    <Screen testID="kid-section" title={title} subtitle={subtitle} onBack={onBack}>
      {onCertificate ? (
        <Row
          icon={Award}
          title={strings.rewards.certificate.title}
          subtitle={strings.rewards.certificate.row}
          onPress={onCertificate}
          last
          testID="certificate-row"
        />
      ) : null}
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
            // A lesson coming soon, as its row says (docs/adr/0117): quiet.
            if (isComingSoonLesson(lesson))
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
      {labs}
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
  const section: SectionProgressRow | undefined = sections.data?.find(
    (row) => row.section_id === sectionId,
  );
  const rows =
    lessons.data && placements.data
      ? lessonsOf(lessons.data, sectionId, placements.data)
      : undefined;
  // A lesson kids can open has a lab (docs/adr/0137); a recap item or one coming soon may have none.
  const withLab = (rows ?? [])
    .filter((row) => row.kind === 'lesson' && !isComingSoonLesson(row))
    .map((row) => ({ id: row.lesson_id, title: row.lesson_title }));
  const [open, setOpen] = useState(false);
  // Only a chapter whose every lesson is finished has one, dated by the last of them.
  const finishedAt =
    section && section.lessons_total > 0 && section.lessons_completed >= section.lessons_total
      ? latest((rows ?? []).map((row) => row.completed_at))
      : null;
  return (
    <>
      <SectionView
        onCertificate={finishedAt ? () => setOpen(true) : undefined}
        title={section ? chapterPlace(section) : ''}
        subtitle={kid.kid ? kidName(kid.kid) : ''}
        state={toViewState({ ...lessons, error: lessons.error ?? placements.error, data: rows })}
        onRetry={() => {
          void lessons.refetch();
          void placements.refetch();
        }}
        onBack={back}
        labs={
          rows && withLab.length > 0 ? (
            <Slot name="kidLabs" kidId={kidId} lessons={withLab} />
          ) : undefined
        }
        unitTest={unitTests.data?.find((row) => row.section_id === sectionId) ?? null}
      />
      <CertificateSheet
        data={
          open && finishedAt && section
            ? {
                name: kid.kid ? kidName(kid.kid) : '',
                chapter: section.book
                  ? strings.learn.chapter(
                      chapterNumber(section.section_position),
                      section.section_title,
                    )
                  : section.section_title,
                book: section.book ?? null,
                finishedAt,
                examPct: section.avg_best_exam_pct,
              }
            : null
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}
