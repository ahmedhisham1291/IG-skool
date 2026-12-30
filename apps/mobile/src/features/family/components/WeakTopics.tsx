// "Needs practice" on a child's page (docs/adr/0165): up to three lessons, and what the child can do
// about them. Without a mistake there is no section, so it never says a child is weak by default.
import { useMemo } from 'react';
import { View } from 'react-native';
import { useMistakes } from '@/features/practice';
import { strings } from '@/strings';
import { Row, Text } from '@/ui';
import { RotateCcw } from '@/ui/icons';
import { useKidLessons } from '../hooks/useFamily';
import { weakTopics, type WeakTopic } from '../model/weak';
import { SectionHead } from './SectionHead';

const words = strings.family.kid.weak;

export function WeakTopicsView({
  name,
  topics,
  onOpen,
}: {
  name: string;
  topics: readonly WeakTopic[];
  onOpen: (sectionId: string) => void;
}) {
  if (topics.length === 0) return null;
  return (
    <View testID="weak-topics">
      <SectionHead title={words.title} />
      {topics.map((topic, i) => (
        <Row
          key={topic.lessonId}
          icon={RotateCcw}
          title={topic.title}
          subtitle={words.mistakes(topic.mistakes)}
          onPress={() => onOpen(topic.sectionId)}
          last={i === topics.length - 1}
        />
      ))}
      <Text variant="caption" tone="textMuted">
        {words.hint(name)}
      </Text>
    </View>
  );
}

export function WeakTopics({
  kidId,
  name,
  onOpen,
}: {
  kidId: string;
  name: string;
  onOpen: (sectionId: string) => void;
}) {
  const mistakes = useMistakes(kidId);
  const lessons = useKidLessons(kidId);
  const topics = useMemo(
    () => weakTopics(mistakes.data ?? [], lessons.data ?? []),
    [mistakes.data, lessons.data],
  );
  return <WeakTopicsView name={name} topics={topics} onOpen={onOpen} />;
}
