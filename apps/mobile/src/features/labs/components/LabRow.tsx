// One lab in a chapter's list (docs/adr/0157): its number, its lesson's title once, how far the kid
// got, and a tap that opens it.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Row, Text, space } from '@/ui';
import { useLabState } from '../hooks/useLabs';
import type { LabState } from '../model/state';

export interface LabRowViewProps {
  title: string;
  number: number;
  last: boolean;
  progress: LabState | null;
  onOpen: () => void;
}

const words = strings.labs;

export function LabRowView({ title, number, last, progress, onOpen }: LabRowViewProps) {
  const value = !progress
    ? words.notStarted
    : progress.finished
      ? words.finished
      : words.progress(progress.done, progress.total);
  return (
    <View style={styles.lab}>
      <Text variant="label" tone="textMuted" tabular style={styles.number}>
        {number}
      </Text>
      <View style={styles.row}>
        <Row
          title={title}
          subtitle={value}
          trailing={
            progress ? (
              <Arc
                progress={progress.finished ? 1 : progress.done / progress.total}
                size={32}
                accessibilityLabel={words.progressLabel}
                accessibilityValueText={value}
              />
            ) : undefined
          }
          onPress={onOpen}
          accessibilityLabel={`${number}. ${title}, ${value}`}
          last={last}
          testID={`lab-row-${number}`}
        />
      </View>
    </View>
  );
}

/** The row of one bundled lab. */
export function LabRow({ slug, ...row }: { slug: string } & Omit<LabRowViewProps, 'progress'>) {
  return <LabRowView {...row} progress={useLabState(slug)} />;
}

const styles = StyleSheet.create({
  lab: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3) },
  number: { width: 20, paddingTop: space(4) + 4 },
  row: { flex: 1 },
});
