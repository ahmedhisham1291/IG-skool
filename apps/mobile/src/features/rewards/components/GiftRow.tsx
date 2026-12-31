// The gifts on a child's page of the parent, one for points and one for a streak: how far the child
// is, and the sheet to promise, change or give each.
import { useState } from 'react';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Row, toast } from '@/ui';
import { Flame, Gift } from '@/ui/icons';
import { useChangeGift, useRewards, type GiftChange } from '../hooks/useRewards';
import { useStreak } from '../hooks/useStreak';
import { openGift, type GiftGoal, type OpenGift } from '../model/gift';
import { GiftSheet } from './GiftSheet';

const words = strings.rewards.gift;

export interface GiftRowViewProps {
  goal: GiftGoal;
  /** The points or the days the child has now. */
  have: number;
  gift: OpenGift | null;
  onPress: () => void;
}

export function GiftRowView({ goal, have, gift, onPress }: GiftRowViewProps) {
  const own = words[goal];
  const line = !gift
    ? own.none(have)
    : gift.reached
      ? words.readyToGive
      : own.progress(have, gift.target);
  return (
    <Row
      icon={goal === 'points' ? Gift : Flame}
      title={gift ? words.rowTitle(gift.title) : own.promise}
      subtitle={line}
      onPress={onPress}
      last
      testID={`gift-row-${goal}`}
    />
  );
}

function GiftOf(props: {
  kidId: string;
  name: string;
  goal: GiftGoal;
  have: number;
  gift: OpenGift | null;
}) {
  const { kidId, goal, have, gift } = props;
  const change = useChangeGift(kidId, goal);
  const [opened, setOpened] = useState(0);
  const [open, setOpen] = useState(false);
  const apply = (next: GiftChange) =>
    change.mutate(next, {
      onSuccess: () => {
        setOpen(false);
        toast.show(words.done[next.do], 'success');
      },
    });
  return (
    <>
      <GiftRowView
        goal={goal}
        have={have}
        gift={gift}
        onPress={() => {
          change.reset();
          setOpened((n) => n + 1);
          setOpen(true);
        }}
      />
      <GiftSheet
        key={opened}
        visible={open}
        name={props.name}
        goal={goal}
        have={have}
        gift={gift}
        onChange={apply}
        working={change.isPending ? change.variables.do : null}
        error={change.error ? showError(change.error) : null}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export function GiftRows({ kidId, name }: { kidId: string; name: string }) {
  const { data: rewards } = useRewards(kidId);
  const { data: streak } = useStreak(kidId);
  if (!rewards) return null;
  const who = { kidId, name };
  return (
    <>
      <GiftOf {...who} goal="points" have={rewards.points} gift={openGift(rewards, 'points')} />
      {streak ? (
        <GiftOf {...who} goal="streak" have={streak.days} gift={openGift(rewards, 'streak')} />
      ) : null}
    </>
  );
}
