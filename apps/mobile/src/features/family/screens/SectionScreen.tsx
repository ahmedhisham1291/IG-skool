// The lessons of one section for one child: status and lesson grade.
import type { LessonProgressRow, SectionProgressRow } from '@ig-skool/shared';
import { BookOpen, CircleCheck, CircleDashed, CirclePlay } from 'lucide-react-native';
import { View } from 'react-native';
import { toViewState, type ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { EmptyState, ErrorState, Row, Screen, SkeletonGroup, SkeletonRow } from '@/ui';
import { useBack } from '../hooks/useBack';
import { useKid, useKidLessons, useKidSections } from '../hooks/useFamily';
import { lessonGrade, lessonStatus, lessonsOf } from '../model/progress';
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
}

export function SectionView({ title, subtitle, state, onRetry, onBack }: SectionViewProps) {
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
                last={i === state.data.length - 1}
              />
            );
          })}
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
  const section: SectionProgressRow | undefined = sections.data?.find(
    (row) => row.section_id === sectionId,
  );
  const rows = lessons.data ? lessonsOf(lessons.data, sectionId) : undefined;
  return (
    <SectionView
      title={section?.section_title ?? ''}
      subtitle={kid.kid ? kidName(kid.kid) : ''}
      state={toViewState({ ...lessons, data: rows })}
      onRetry={() => void lessons.refetch()}
      onBack={back}
    />
  );
}
