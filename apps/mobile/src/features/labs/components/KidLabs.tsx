// The labs of a chapter for one child, on the parent's page (docs/adr/0199): which are finished.
import { View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Row, Text } from '@/ui';
import { useKidLabs } from '../hooks/useLabs';
import { labState, type LabState } from '../model/state';

export interface LessonWithLab {
  id: string;
  title: string;
}

export function KidLabsView({
  labs,
}: {
  labs: readonly { lesson: LessonWithLab; state: LabState | null }[];
}) {
  if (labs.length === 0) return null;
  return (
    <View testID="kid-labs">
      <Text variant="heading">{strings.labs.kid.title}</Text>
      {labs.map(({ lesson, state }, i) => {
        const line = !state
          ? strings.labs.notStarted
          : state.finished
            ? strings.labs.finished
            : strings.labs.progress(state.done, state.total);
        return (
          <Row
            key={lesson.id}
            title={lesson.title}
            subtitle={line}
            trailing={
              state ? (
                <Arc
                  progress={state.finished ? 1 : state.done / state.total}
                  size={32}
                  accessibilityLabel={strings.labs.progressLabel}
                  accessibilityValueText={line}
                />
              ) : undefined
            }
            last={i === labs.length - 1}
          />
        );
      })}
    </View>
  );
}

/** Nothing until it is known: a lab is never said to be untouched while that is only not read yet. */
export function KidLabs({ kidId, lessons }: { kidId: string; lessons: readonly LessonWithLab[] }) {
  const { data } = useKidLabs(kidId);
  if (!data) return null;
  return (
    <KidLabsView
      labs={lessons.map((lesson) => ({
        lesson,
        state: labState(
          data.find((row) => row.lesson_id === lesson.id),
          null,
        ),
      }))}
    />
  );
}
