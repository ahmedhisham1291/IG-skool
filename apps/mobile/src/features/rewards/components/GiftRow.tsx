// The gift on a child's page of the parent: the points, what was promised, and the sheet for it.
import type { KidRewards } from '@ig-skool/shared';
import { useState } from 'react';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Row, toast } from '@/ui';
import { Gift } from '@/ui/icons';
import { useChangeGift, useRewards, type GiftChange } from '../hooks/useRewards';
import { GiftSheet } from './GiftSheet';

const words = strings.rewards.gift;

export function GiftRowView({ rewards, onPress }: { rewards: KidRewards; onPress: () => void }) {
  const { gift, points } = rewards;
  const line = !gift
    ? words.none(points)
    : gift.reached_at
      ? words.readyToGive
      : words.progress(points, gift.points);
  return (
    <Row
      icon={Gift}
      title={gift ? words.rowTitle(gift.title) : words.promise}
      subtitle={line}
      onPress={onPress}
      last
      testID="gift-row"
    />
  );
}

export function GiftRow({ kidId, name }: { kidId: string; name: string }) {
  const { data } = useRewards(kidId);
  const change = useChangeGift(kidId);
  const [opened, setOpened] = useState(0);
  const [open, setOpen] = useState(false);
  if (!data) return null;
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
        rewards={data}
        onPress={() => {
          change.reset();
          setOpened((n) => n + 1);
          setOpen(true);
        }}
      />
      <GiftSheet
        key={opened}
        visible={open}
        name={name}
        rewards={data}
        onChange={apply}
        working={change.isPending ? change.variables.do : null}
        error={change.error ? showError(change.error) : null}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
