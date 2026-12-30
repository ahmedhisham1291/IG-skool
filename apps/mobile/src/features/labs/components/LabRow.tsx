// One lab in a chapter's list (docs/adr/0157): its number, its lesson's title once, how far the kid
// got in this session, and a tap that opens it.
import type { LabProgress } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Row, Text, space } from '@/ui';
import { useLabProgress } from '../hooks/useLabProgress';

export interface LabRowViewProps {
  title: string;
  number: number;
  last: boolean;
  progress: LabProgress | null;
  onOpen: () => void;
}

const words = strings.labs;

export function LabRowView({ title, number, last, progress, onOpen }: LabRowViewProps) {
  const value = progress ? words.progress(progress.done, progress.total) : words.notStarted;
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
                progress={progress.done / progress.total}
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

/** The row of one bundled lab, with this session's progress. */
export function LabRow({ slug, ...row }: { slug: string } & Omit<LabRowViewProps, 'progress'>) {
  return <LabRowView {...row} progress={useLabProgress(slug)} />;
}

const styles = StyleSheet.create({
  lab: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3) },
  number: { width: 20, paddingTop: space(4) + 4 },
  row: { flex: 1 },
});
