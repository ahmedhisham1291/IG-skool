// A child's sections as rows: lessons done, the arc, and the section's average grade, under one
// heading per book when the year follows books (W181).
import { groupByBook, type SectionProgressRow } from '@ig-skool/shared';
import { View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Row, Text } from '@/ui';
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
  return (
    <View>
      {groups.map((group) => (
        <View key={group.book ?? ''}>
          {group.book ? (
            <Text variant="label" tone="textMuted" accessibilityRole="header">
              {group.book}
            </Text>
          ) : null}
          {group.units.map((section, i) => (
            <SectionLine
              key={section.section_id}
              section={section}
              onOpen={onOpen}
              last={i === group.units.length - 1}
            />
          ))}
        </View>
      ))}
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
  const value = words.kid.section(section.lessons_completed, section.lessons_total);
  return (
    <Row
      title={section.section_title}
      subtitle={
        section.avg_best_exam_pct === null
          ? words.kidCard.noGrade
          : words.kidCard.average(formatPercent(section.avg_best_exam_pct))
      }
      value={value}
      trailing={
        <Arc
          progress={section.completed_pct / 100}
          size={32}
          accessibilityLabel={words.kid.arc}
          accessibilityValueText={value}
        />
      }
      onPress={() => onOpen(section.section_id)}
      last={last}
    />
  );
}
