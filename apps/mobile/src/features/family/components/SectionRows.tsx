// A child's chapters as rows: lessons done, the arc, and the chapter's exam grade, under one
// collapsible heading per book (W181, docs/adr/0112). Books start collapsed; what the parent opens
// is remembered on this device, per child.
import { bookNumber, chapterNumber, groupByBook, type SectionProgressRow } from '@ig-skool/shared';
import { View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { bookKey, isOpen } from '@/lib/openParts';
import { useOpenParts } from '@/lib/openPartsStore';
import { Arc, Disclosure, Row } from '@/ui';
import { sortSections } from '../model/progress';

const words = strings.family;

export function SectionRows({
  sections,
  onOpen,
}: {
  sections: SectionProgressRow[];
  onOpen: (sectionId: string) => void;
}) {
  const groups = groupByBook(sortSections(sections));
  const kid = sections[0]?.kid_id ?? null;
  const { open, toggle } = useOpenParts(kid ? `parent-${kid}` : null);
  return (
    <View>
      {groups.map((group) => {
        const lines = group.units.map((section, i) => (
          <SectionLine
            key={section.section_id}
            section={section}
            onOpen={onOpen}
            last={i === group.units.length - 1}
          />
        ));
        if (!group.book) return <View key="">{lines}</View>;
        const first = group.units[0];
        const key = bookKey(first?.subject_id ?? '', bookNumber(first?.section_position ?? 0));
        const done = group.units.reduce((n, u) => n + u.lessons_completed, 0);
        const total = group.units.reduce((n, u) => n + u.lessons_total, 0);
        return (
          <Disclosure
            key={key}
            level="book"
            title={group.book}
            subtitle={
              total === 0 ? words.lesson.comingSoon : strings.learn.outline.bookValue(done, total)
            }
            open={isOpen(open, key)}
            onToggle={() => toggle(key)}
            testID={`kid-book-${group.book}`}
          >
            {lines}
          </Disclosure>
        );
      })}
    </View>
  );
}

function SectionLine({
  section,
  onOpen,
  last,
}: {
  section: SectionProgressRow;
  onOpen: (sectionId: string) => void;
  last: boolean;
}) {
  // A chapter with only coming-soon lessons has nothing to count: no share, no arc (adr 0117).
  const soon = section.lessons_total === 0;
  const value = soon
    ? words.lesson.comingSoon
    : words.kid.section(section.lessons_completed, section.lessons_total);
  const title = section.book
    ? strings.learn.chapter(chapterNumber(section.section_position), section.section_title)
    : section.section_title;
  return (
    <Row
      title={title}
      subtitle={
        section.avg_best_exam_pct === null
          ? words.kidCard.noGrade
          : words.kid.chapterExam(formatPercent(section.avg_best_exam_pct))
      }
      value={value}
      trailing={
        soon ? undefined : (
          <Arc
            progress={section.completed_pct / 100}
            size={32}
            accessibilityLabel={words.kid.arc}
            accessibilityValueText={value}
          />
        )
      }
      onPress={() => onOpen(section.section_id)}
      last={last}
    />
  );
}
