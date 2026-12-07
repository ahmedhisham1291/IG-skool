// A child's sections as rows: lessons done, the arc, and the section's average grade.
import type { SectionProgressRow } from '@ig-skool/shared';
import { View } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Row } from '@/ui';
import { sortSections } from '../model/progress';

const words = strings.family;

export function SectionRows({
  sections,
  onOpen,
}: {
  sections: SectionProgressRow[];
  onOpen: (sectionId: string) => void;
}) {
  const rows = sortSections(sections);
  return (
    <View>
      {rows.map((section, i) => {
        const value = words.kid.section(section.lessons_completed, section.lessons_total);
        return (
          <Row
            key={section.section_id}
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
            last={i === rows.length - 1}
          />
        );
      })}
    </View>
  );
}
