// One child on the family home: name, lessons and average grade, last activity, the lessons arc.
// A row with a hairline, like every list in the app.
import type { KidSummaryRow } from '@ig-skool/shared';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { Arc, Row } from '@/ui';
import { activityLabel, kidName } from '../model/summary';

const words = strings.family.kidCard;

export interface KidRowProps {
  kid: KidSummaryRow;
  now: Date;
  onPress: () => void;
  last: boolean;
}

export function KidRow({ kid, now, onPress, last }: KidRowProps) {
  const name = kidName(kid);
  const share = kid.lessons_total === 0 ? 0 : kid.lessons_completed / kid.lessons_total;
  const lessons = words.lessons(kid.lessons_completed, kid.lessons_total);
  const pct = kid.avg_best_exam_pct === null ? null : formatPercent(kid.avg_best_exam_pct);
  const grade = pct === null ? words.noGrade : words.average(pct);
  const activity = activityLabel(kid.last_activity_at, now);
  return (
    <Row
      testID={`kid-row-${kid.username}`}
      title={name}
      subtitle={[words.line(lessons, pct), activity]}
      trailing={
        <Arc
          progress={share}
          size={32}
          accessibilityLabel={words.arc}
          accessibilityValueText={lessons}
        />
      }
      onPress={onPress}
      accessibilityLabel={`${name}, ${lessons}, ${grade}, ${activity}`}
      accessibilityHint={words.open(name)}
      last={last}
    />
  );
}
