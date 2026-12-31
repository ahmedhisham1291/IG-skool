// One badge: a brass disc once it is earned, an arc on the way to it.
import type { StreakDays } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Icon, Row, colors, layout, radius } from '@/ui';
import { Award, BookOpen, Flame, Star } from '@/ui/icons';
import type { Badge } from '../model/badges';

const words = strings.progress.badges;

export function badgeTitle(badge: Badge): string {
  if (badge.kind === 'chapter')
    return strings.learn.chapter(badge.section.number, badge.section.title);
  return badge.kind === 'lessons' ? words.lessons(badge.count) : words.streak(badge.count);
}

/** What a badge is for, under its title. */
function badgeLine(badge: Badge, earned: boolean): string | undefined {
  if (badge.kind !== 'chapter')
    return badge.kind === 'streak'
      ? strings.rewards.streak.names[badge.count as StreakDays]
      : undefined;
  if (!earned) return words.chapterNext;
  return badge.star ? words.chapterStar : words.chapterDone;
}

const ICONS = { chapter: Award, lessons: BookOpen, streak: Flame } as const;

export interface BadgeRowProps {
  badge: Badge;
  /** Left out for an earned badge. */
  progress?: number;
  onPress?: () => void;
  last: boolean;
}

export function BadgeRow({ badge, progress, onPress, last }: BadgeRowProps) {
  const starred = badge.kind === 'chapter' && badge.star;
  return (
    <Row
      title={badgeTitle(badge)}
      subtitle={badgeLine(badge, progress === undefined)}
      trailing={
        progress === undefined ? (
          <View style={styles.disc}>
            <Icon icon={starred ? Star : ICONS[badge.kind]} tone="onLight" size={20} />
          </View>
        ) : (
          <Arc progress={progress} size={36} accessibilityLabel={words.arc} />
        )
      }
      onPress={onPress}
      last={last}
      testID={`badge-${badge.id}`}
    />
  );
}

const styles = StyleSheet.create({
  disc: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
  },
});
