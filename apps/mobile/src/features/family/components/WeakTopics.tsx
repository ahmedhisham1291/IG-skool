// "Needs practice" on a child's page (docs/adr/0165): up to three lessons, the way to every mistake by
// chapter (docs/adr/0195), and what the child can do about them. Without a mistake there is no section, so it never says a child is weak by default.
import { useMemo } from 'react';
import { View } from 'react-native';
import { countMistakes, useMistakes } from '@/features/practice';
import { strings } from '@/strings';
import { Row, Text, TourTarget } from '@/ui';
import { ListChecks, RotateCcw } from '@/ui/icons';
import { useKidLessons } from '../hooks/useFamily';
import { weakTopics, type WeakTopic } from '../model/weak';
import { SectionHead } from './SectionHead';

const { weak: words, mistakes: all } = strings.family.kid;

export function WeakTopicsView({
  name,
  topics,
  waiting,
  onOpen,
  onAll,
}: {
  name: string;
  topics: readonly WeakTopic[];
  /** Every question to put right, also those of lessons not listed here. */
  waiting: number;
  onOpen: (sectionId: string) => void;
  onAll: () => void;
}) {
  if (waiting === 0) return null;
  return (
    <TourTarget id="kid.weak">
      <View testID="weak-topics">
        <SectionHead title={words.title} />
        {topics.map((topic) => (
          <Row
            key={topic.lessonId}
            icon={RotateCcw}
            title={topic.title}
            subtitle={words.mistakes(topic.mistakes)}
            onPress={() => onOpen(topic.sectionId)}
          />
        ))}
        <Row
          icon={ListChecks}
          title={all.row}
          subtitle={strings.practice.waiting(waiting)}
          onPress={onAll}
          last
        />
        <Text variant="caption" tone="textMuted">
          {words.hint(name)}
        </Text>
      </View>
    </TourTarget>
  );
}

export function WeakTopics({
  kidId,
  name,
  onOpen,
  onAll,
}: {
  kidId: string;
  name: string;
  onOpen: (sectionId: string) => void;
  onAll: () => void;
}) {
  const mistakes = useMistakes(kidId);
  const lessons = useKidLessons(kidId);
  const topics = useMemo(
    () => weakTopics(mistakes.data ?? [], lessons.data ?? []),
    [mistakes.data, lessons.data],
  );
  return (
    <WeakTopicsView
      name={name}
      topics={topics}
      waiting={countMistakes(mistakes.data ?? [])}
      onOpen={onOpen}
      onAll={onAll}
    />
  );
}
