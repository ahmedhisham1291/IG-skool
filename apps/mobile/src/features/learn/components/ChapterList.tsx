// A chapter's list (docs/adr/0112): its lessons in book order with each recap item where it sits
// (after the lessons it covers), then the chapter lab when the chapter has any lab, then the
// chapter exam. Used inside an open chapter of the Learn page and on the chapter screen.
import { FlaskConical, PlayCircle } from '@/ui/icons';
import { View } from 'react-native';
import { strings } from '@/strings';
import { Notice, Row, Text } from '@/ui';
import type { OutlineLesson, OutlineSection } from '../model/outline';
import { LessonRow } from './OutlineRows';
import { UnitTestRow } from './UnitTestRow';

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
            last={i === section.lessons.length - 1 && labs.length === 0 && !section.unitTest}
          />
        );
      })}
      {labs.length > 0 ? (
        <Row
          icon={FlaskConical}
          title={words.chapterLab.title}
          subtitle={words.chapterLab.count(labs.length)}
          onPress={section.locked ? undefined : () => onOpenChapterLab(section.id)}
          testID={`chapter-lab-${section.id}`}
        />
      ) : null}
      {section.unitTest ? (
        <View>
          <Text variant="label" tone="textMuted">
            {words.unitTest.heading}
          </Text>
          {section.unitTest.state === 'lessons_left' ? (
            <Notice message={words.unitTest.lessonsFirst} />
          ) : null}
          <UnitTestRow test={section.unitTest} onOpen={onOpenUnitTest} />
        </View>
      ) : null}
    </View>
  );
}
