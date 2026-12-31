// The parent's sheet for a gift: promise or change one; once it is reached, say that it was given.
import { GIFT_TITLE_MAX, type KidRewards } from '@ig-skool/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Input, Notice, Sheet, space, type ErrorWords } from '@/ui';
import type { GiftChange } from '../hooks/useRewards';
import { fewestPoints, readGift } from '../model/gift';

const words = strings.rewards.gift;

export interface GiftSheetProps {
  visible: boolean;
  name: string;
  rewards: KidRewards;
  onChange: (change: GiftChange) => void;
  /** Which button is at work. */
  working: GiftChange['do'] | null;
  error: ErrorWords | null;
  onClose: () => void;
}

function GiveBody(props: GiftSheetProps) {
  return (
    <View style={styles.body}>
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Button
        label={words.given}
        onPress={() => props.onChange({ do: 'give' })}
        loading={props.working === 'give'}
      />
      <Button label={words.notYet} variant="secondary" onPress={props.onClose} />
    </View>
  );
}

function PromiseBody(props: GiftSheetProps) {
  const { points: have, gift } = props.rewards;
  const [title, setTitle] = useState(gift?.title ?? '');
  const [points, setPoints] = useState(gift ? String(gift.points) : '');
  const [tried, setTried] = useState(false);
  const draft = readGift(title, points, have);
  const badTitle = tried && title.trim() === '';
  return (
    <View style={styles.body}>
      <Input
        label={words.titleLabel}
        hint={words.titleHint}
        value={title}
        onChangeText={setTitle}
        maxLength={GIFT_TITLE_MAX}
        error={badTitle ? words.titleMissing : undefined}
      />
      <Input
        label={words.pointsLabel}
        hint={words.pointsHint(props.name, have)}
        value={points}
        onChangeText={setPoints}
        keyboardType="number-pad"
        maxLength={5}
        error={tried && !draft && !badTitle ? words.pointsWrong(fewestPoints(have)) : undefined}
      />
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
      <Button
        label={words.save}
        onPress={() => (draft ? props.onChange({ do: 'save', gift: draft }) : setTried(true))}
        loading={props.working === 'save'}
      />
      {gift ? (
        <Button
          label={words.remove}
          variant="secondary"
          destructive
          onPress={() => props.onChange({ do: 'remove' })}
          loading={props.working === 'remove'}
        />
      ) : null}
    </View>
  );
}

/** Mount it with a key per opening: it starts from the gift as it is. */
export function GiftSheet(props: GiftSheetProps) {
  const { gift } = props.rewards;
  const reached = gift?.reached_at != null;
  return (
    <Sheet
      visible={props.visible}
      onClose={props.onClose}
      title={reached ? words.reachedTitle : words.sheetTitle(props.name)}
      description={reached ? words.reachedBody(props.name, gift.title) : words.body}
    >
      {reached ? <GiveBody {...props} /> : <PromiseBody {...props} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({ body: { gap: space(4) } });
