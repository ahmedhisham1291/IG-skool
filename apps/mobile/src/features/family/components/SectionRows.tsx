// A child's chapters as rows: lessons done, the arc, and the chapter's exam grade, under one
// collapsible heading per book (W181, docs/adr/0112), each book once and nothing but books, by the
// same rule as the kid's Learn page (`booksOf`, docs/adr/0118). Books start collapsed; what the
// parent opens is remembered on this device, per child.
import {
  bookNumber,
  booksOf,
  chapterNumber,
  isTrainingBook,
  type SectionProgressRow,
} from '@ig-skool/shared';
import { View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { bookKey, isOpen } from '@/lib/openParts';
import { useOpenParts } from '@/lib/openPartsStore';
import { Arc, Disclosure, Row } from '@/ui';

const words = strings.family;

export function SectionRows({
  sections,
  onOpen,
}: {
  sections: SectionProgressRow[];
  onOpen: (sectionId: string) => void;
}) {
  const groups = booksOf(sections, (s) => ({
    book: s.book,
    position: s.section_position,
    title: s.section_title,
    // The training exams hold no lessons; their results are among the child's exams (adr 0183).
  })).filter((group) => !isTrainingBook(group.book));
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
              total === 0 ? words.kid.nothingYet : strings.learn.outline.bookValue(done, total)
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
  // Every lesson is coming soon (adr 0182). Nothing to count: no share, no arc.
  const empty = section.lessons_total === 0;
  const value = empty
    ? words.kid.nothingYet
    : words.kid.section(section.lessons_completed, section.lessons_total);
  const title = strings.learn.chapter(
    chapterNumber(section.section_position),
    section.section_title,
  );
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
        empty ? undefined : (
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
