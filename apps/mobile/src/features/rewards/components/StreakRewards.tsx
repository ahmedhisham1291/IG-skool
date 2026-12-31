// What a streak earns as it grows (docs/adr/0179): a name and points for each number of days.
import { STREAK_REWARDS } from '@ig-skool/shared';
import { View } from 'react-native';
import { strings } from '@/strings';
import { Row, Text } from '@/ui';
import { CircleCheck, CircleDashed } from '@/ui/icons';

const words = strings.rewards.streak;

/** The first reward a streak of so many days has not reached; none after the last. */
export function nextReward(days: number) {
  return STREAK_REWARDS.find((reward) => reward.days > days) ?? null;
}

/** `best`: the longest streak so far, which says what was ever reached. */
export function StreakRewards({ best }: { best: number }) {
  return (
    <View>
      <Text variant="label">{words.rewardsTitle}</Text>
      {STREAK_REWARDS.map(({ days, points }, i) => {
        const earned = best >= days;
        return (
          <Row
            key={days}
            icon={earned ? CircleCheck : CircleDashed}
            title={words.names[days]}
            subtitle={words.inARow(days)}
            quiet={!earned}
            trailing={
              <Text variant="body" tone={earned ? 'brassText' : 'textMuted'} tabular>
                {words.pays(points)}
              </Text>
            }
            accessibilityLabel={words.spoken(words.names[days], days, points, earned)}
            last={i === STREAK_REWARDS.length - 1}
            testID={`streak-reward-${days}`}
          />
        );
      })}
    </View>
  );
}
