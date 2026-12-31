// A chapter's list (docs/adr/0112): its lessons in book order with each recap item where it sits
// (after the lessons it covers), then the chapter lab and the chapter exam, highlighted in two
// colours and always there (docs/adr/0182): coming soon while the chapter has none. Used inside an open chapter of the Learn page and on the chapter screen.
import { FlaskConical, PlayCircle } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { HighlightCard, Notice, Row, space } from '@/ui';
import type { OutlineLesson, OutlineSection } from '../model/outline';
import { LessonRow } from './OutlineRows';
import { UnitTestCard } from './UnitTestCard';

export interface ChapterListProps {
  section: OutlineSection;
  onOpenLesson: (lessonId: string) => void;
  onOpenChapterLab: (sectionId: string) => void;
  onOpenUnitTest: (assessmentId: string) => void;
}

function RecapRow({ recap, onOpen }: { recap: OutlineLesson; onOpen: (id: string) => void }) {
  const words = strings.learn.recap;
  return (
    <Row
      icon={PlayCircle}
      title={recap.title}
      subtitle={words.covers(recap.coversCount)}
      onPress={recap.state === 'locked' ? undefined : () => onOpen(recap.id)}
      accessibilityLabel={`${recap.title}, ${words.covers(recap.coversCount)}`}
      testID={`recap-${recap.id}`}
    />
  );
}

export function ChapterList({
  section,
  onOpenLesson,
  onOpenChapterLab,
  onOpenUnitTest,
}: ChapterListProps) {
  const words = strings.learn;
  const labs = section.labs;
  let number = 0;
  return (
    <View>
      {section.lessons.map((item, i) => {
        if (item.kind === 'recap')
          return <RecapRow key={item.id} recap={item} onOpen={onOpenLesson} />;
        const index = number++;
        return (
          <LessonRow
            key={item.id}
            lesson={item}
            index={index}
            onOpen={onOpenLesson}
            last={i === section.lessons.length - 1}
          />
        );
      })}
      <View style={styles.extras}>
        <HighlightCard
          icon={FlaskConical}
          tone="sky"
          title={words.chapterLab.title}
          subtitle={labs.length > 0 ? words.chapterLab.count(labs.length) : words.lesson.comingSoon}
          onPress={
            section.locked || labs.length === 0 ? undefined : () => onOpenChapterLab(section.id)
          }
          testID={`chapter-lab-${section.id}`}
        />
        {section.unitTest?.state === 'lessons_left' ? (
          <Notice message={words.unitTest.lessonsFirst} />
        ) : null}
        <UnitTestCard test={section.unitTest} onOpen={onOpenUnitTest} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ extras: { gap: space(3), paddingVertical: space(4) } });
